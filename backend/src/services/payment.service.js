import { randomUUID } from 'crypto';
import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import { pool } from '../config/db.js';
import { badRequest, forbidden, notFound } from '../utils/errors.js';

const TOPUP_METHODS = ['bank_card'];
const PAYMENT_METHODS = ['wallet_transfer'];
const ADMIN_FEE_RATE = 0.05;

async function ensureUserWallet(userId) {
  const [rows] = await pool.query(
    `SELECT id, owner_user_id, owner_type, currency, balance
     FROM wallets
     WHERE owner_type = 'user' AND owner_user_id = ?
     LIMIT 1`,
    [Number(userId)]
  );

  if (rows.length > 0) {
    return rows[0];
  }

  const [result] = await pool.query(
    `INSERT INTO wallets (owner_type, owner_user_id, label, currency, balance)
     VALUES ('user', ?, ?, 'MGA', 0)`,
    [Number(userId), `Wallet utilisateur #${Number(userId)}`]
  );

  const [createdRows] = await pool.query('SELECT * FROM wallets WHERE id = ?', [Number(result.insertId)]);
  return createdRows[0];
}

async function ensurePlatformWallet() {
  const [rows] = await pool.query(
    `SELECT id, owner_type, owner_user_id, label, currency, balance
     FROM wallets
     WHERE owner_type = 'platform'
     LIMIT 1`
  );

  if (rows.length > 0) {
    return rows[0];
  }

  const [result] = await pool.query(
    `INSERT INTO wallets (owner_type, owner_user_id, label, currency, balance)
     VALUES ('platform', NULL, 'Wallet plateforme', 'MGA', 0)`
  );
  const [createdRows] = await pool.query('SELECT * FROM wallets WHERE id = ?', [Number(result.insertId)]);
  return createdRows[0];
}

async function ensureAdminCommissionWallet() {
  const [adminRows] = await pool.query(
    `SELECT ur.utilisateur_id
     FROM user_roles ur
     INNER JOIN roles r ON r.id = ur.role_id
     WHERE r.code = 'admin'
     ORDER BY ur.utilisateur_id ASC
     LIMIT 1`
  );
  if (adminRows.length === 0) throw notFound('No administrator account found');
  return ensureUserWallet(Number(adminRows[0].utilisateur_id));
}

async function isAdminUser(userId) {
  const [rows] = await pool.query(
    `SELECT 1
     FROM user_roles ur
     INNER JOIN roles r ON r.id = ur.role_id
     WHERE ur.utilisateur_id = ? AND r.code = 'admin'
     LIMIT 1`,
    [Number(userId)]
  );
  return rows.length > 0;
}

async function getMissionForPayment(missionId) {
  const [rows] = await pool.query(
    `SELECT m.id, m.titre, m.auteur_id, m.statut
     FROM missions m
     WHERE m.id = ?
     LIMIT 1`,
    [Number(missionId)]
  );
  if (rows.length === 0) throw notFound('Mission not found');
  return rows[0];
}

async function ensureFreelanceParticipant(missionId, freelanceId) {
  const [rows] = await pool.query(
    `SELECT id
     FROM mission_participants
     WHERE mission_id = ?
       AND utilisateur_id = ?
       AND statut_participation = 'actif'
     LIMIT 1`,
    [Number(missionId), Number(freelanceId)]
  );
  if (rows.length === 0) throw badRequest('Freelance is not active on this mission');
}

async function saveTransaction({
  walletId,
  relatedWalletId = null,
  transactionType,
  amount,
  method,
  status,
  paymentId = null,
  note = null,
}) {
  await pool.query(
    `INSERT INTO wallet_transactions
      (wallet_id, related_wallet_id, transaction_type, amount, method, status, payment_id, receipt_number, note)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      Number(walletId),
      relatedWalletId ? Number(relatedWalletId) : null,
      transactionType,
      Number(amount),
      method || null,
      status,
      paymentId ? Number(paymentId) : null,
      `RCP-${Date.now()}-${randomUUID().slice(0, 8)}`,
      note || null,
    ]
  );
}

function legacySha256(password) {
  return crypto.createHash('sha256').update(password).digest('hex');
}

async function verifyAccountPassword(userId, password) {
  const [rows] = await pool.query(
    `SELECT password_hash
     FROM users
     WHERE id = ?
     LIMIT 1`,
    [Number(userId)]
  );
  if (rows.length === 0) throw notFound('User not found');
  const hash = String(rows[0].password_hash || '');
  if (!hash) throw forbidden('Password verification failed');
  const isBcrypt = /^\$2[aby]\$/.test(hash);
  const ok = isBcrypt ? await bcrypt.compare(String(password || ''), hash) : legacySha256(String(password || '')) === hash;
  if (!ok) throw forbidden('Invalid account password');
}

function sanitizeCardNumber(cardNumber) {
  return String(cardNumber || '').replace(/\s+/g, '');
}

function validateCardPayload(payload) {
  const cardNumber = sanitizeCardNumber(payload.card_number);
  // Business choice: keep card checks permissive for simulation.
  return {
    last4: cardNumber && cardNumber.length >= 4 ? cardNumber.slice(-4) : '0000',
  };
}

function buildReceiptText(data) {
  return [
    'BRIDGE - CONFIRMATION DE PAIEMENT',
    '---------------------------',
    `Reference: ${data.reference}`,
    `Date: ${new Date(data.created_at).toLocaleString('fr-FR')}`,
    `Mission: ${data.mission_titre || `Mission #${data.mission_id}`}`,
    `Montant brut: ${Number(data.montant).toFixed(2)} ${data.devise || 'MGA'}`,
    `Commission plateforme (5%): ${Number(data.commission_amount).toFixed(2)} ${data.devise || 'MGA'}`,
    `Net freelance: ${Number(data.net_amount).toFixed(2)} ${data.devise || 'MGA'}`,
    `Client payeur: ${data.client_name || 'Client'}`,
    `Freelance beneficiaire: ${data.freelance_name || 'Freelance'}`,
    '',
    'Ce fichier est une preuve fournie par la plateforme Bridge.',
  ];
}

function escapePdfText(value) {
  return String(value || '').replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
}

function createSimplePdf(lines) {
  const body = lines.map((line, index) => `BT /F1 11 Tf 50 ${780 - index * 16} Td (${escapePdfText(line)}) Tj ET`).join('\n');
  const objects = [
    '1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj\n',
    '2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj\n',
    '3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj\n',
    `4 0 obj << /Length ${body.length} >> stream\n${body}\nendstream endobj\n`,
    '5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj\n',
  ];
  let pdf = '%PDF-1.4\n';
  const offsets = [0];
  for (const object of objects) {
    offsets.push(pdf.length);
    pdf += object;
  }
  const xrefOffset = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i < offsets.length; i += 1) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer << /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;
  return Buffer.from(pdf, 'utf8');
}

export const paymentService = {
  async getWalletOverview(userId) {
    const userWallet = await ensureUserWallet(userId);
    const platformWallet = await ensurePlatformWallet();
    const [txRows] = await pool.query(
      `SELECT id, wallet_id, related_wallet_id, transaction_type, amount, method, status, payment_id, receipt_number, note, created_at
       FROM wallet_transactions
       WHERE wallet_id = ?
       ORDER BY id DESC
       LIMIT 25`,
      [Number(userWallet.id)]
    );

    return {
      wallet: {
        id: Number(userWallet.id),
        balance: Number(userWallet.balance || 0),
        currency: userWallet.currency || 'MGA',
      },
      platform_wallet: {
        id: Number(platformWallet.id),
        balance: Number(platformWallet.balance || 0),
        currency: platformWallet.currency || 'MGA',
      },
      transactions: txRows.map((row) => ({
        ...row,
        amount: Number(row.amount || 0),
      })),
    };
  },

  async topUp(userId, payload) {
    const amount = Number(payload.amount || 0);
    const method = String(payload.method || '');
    if (!Number.isFinite(amount) || amount <= 0) throw badRequest('Top-up amount must be greater than 0');
    if (!TOPUP_METHODS.includes(method)) throw badRequest('Unsupported top-up method');
    const cardInfo = validateCardPayload(payload);
    await verifyAccountPassword(userId, payload.account_password);

    const wallet = await ensureUserWallet(userId);

    await pool.query('UPDATE wallets SET balance = balance + ? WHERE id = ?', [amount, Number(wallet.id)]);
    await saveTransaction({
      walletId: wallet.id,
      transactionType: 'topup',
      amount,
      method,
      status: 'completed',
      note: `Rechargement par carte **${cardInfo.last4}`,
    });

    const [updatedRows] = await pool.query('SELECT id, balance, currency FROM wallets WHERE id = ?', [Number(wallet.id)]);
    return {
      wallet: {
        id: Number(updatedRows[0].id),
        balance: Number(updatedRows[0].balance || 0),
        currency: updatedRows[0].currency || 'MGA',
      },
    };
  },

  async withdraw(userId, payload) {
    const amount = Number(payload.amount || 0);
    const method = String(payload.method || '');
    if (!Number.isFinite(amount) || amount <= 0) throw badRequest('Withdraw amount must be greater than 0');
    if (!TOPUP_METHODS.includes(method)) throw badRequest('Unsupported withdraw method');
    const cardInfo = validateCardPayload(payload);
    await verifyAccountPassword(userId, payload.account_password);

    const wallet = await ensureUserWallet(userId);
    const balance = Number(wallet.balance || 0);
    if (balance < amount) throw badRequest('Insufficient wallet balance');

    await pool.query('UPDATE wallets SET balance = balance - ? WHERE id = ?', [amount, Number(wallet.id)]);
    await saveTransaction({
      walletId: wallet.id,
      transactionType: 'payment_out',
      amount,
      method,
      status: 'completed',
      note: `Retrait vers carte **${cardInfo.last4}`,
    });

    const [updatedRows] = await pool.query('SELECT id, balance, currency FROM wallets WHERE id = ?', [Number(wallet.id)]);
    return {
      wallet: {
        id: Number(updatedRows[0].id),
        balance: Number(updatedRows[0].balance || 0),
        currency: updatedRows[0].currency || 'MGA',
      },
    };
  },

  async listPayments(userId, filters = {}) {
    const admin = await isAdminUser(userId);
    const where = [];
    const params = [];

    if (!admin) {
      where.push('(p.payeur_id = ? OR p.beneficiaire_id = ?)');
      params.push(Number(userId), Number(userId));
    }
    if (filters.from) {
      where.push('DATE(p.created_at) >= ?');
      params.push(String(filters.from));
    }
    if (filters.to) {
      where.push('DATE(p.created_at) <= ?');
      params.push(String(filters.to));
    }
    if (filters.profile_id) {
      where.push('(p.payeur_id = ? OR p.beneficiaire_id = ?)');
      params.push(Number(filters.profile_id), Number(filters.profile_id));
    }

    const [rows] = await pool.query(
      `SELECT p.id, p.mission_id, p.payeur_id, p.beneficiaire_id, p.montant, p.devise, p.methode, p.statut, p.reference_externe, p.created_at,
              up.nom AS payeur_nom, up.prenom AS payeur_prenom,
              ub.nom AS beneficiaire_nom, ub.prenom AS beneficiaire_prenom,
              m.titre AS mission_titre 
       FROM paiements p
       INNER JOIN users up ON up.id = p.payeur_id
       INNER JOIN users ub ON ub.id = p.beneficiaire_id
       INNER JOIN missions m ON m.id = p.mission_id
       ${where.length > 0 ? `WHERE ${where.join(' AND ')}` : ''}
       ORDER BY p.id DESC`,
      params
    );
    return { items: rows.map((row) => ({ ...row, montant: Number(row.montant || 0) })) };
  },

  async listTransactions(userId, filters = {}) {
    const admin = await isAdminUser(userId);
    const where = [];
    const params = [];

    if (!admin) {
      where.push('w.owner_user_id = ?');
      params.push(Number(userId));
    }
    if (filters.from) {
      where.push('DATE(wt.created_at) >= ?');
      params.push(String(filters.from));
    }
    if (filters.to) {
      where.push('DATE(wt.created_at) <= ?');
      params.push(String(filters.to));
    }
    if (filters.profile_id) {
      where.push('(w.owner_user_id = ? OR rw.owner_user_id = ? OR p.payeur_id = ? OR p.beneficiaire_id = ?)');
      params.push(Number(filters.profile_id), Number(filters.profile_id), Number(filters.profile_id), Number(filters.profile_id));
    }

    const [rows] = await pool.query(
      `SELECT wt.id, wt.wallet_id, wt.related_wallet_id, wt.transaction_type, wt.amount, wt.method, wt.status, wt.payment_id, wt.receipt_number, wt.note, wt.created_at,
              w.owner_user_id AS owner_user_id,
              rw.owner_user_id AS related_owner_user_id,
              p.mission_id,
              p.payeur_id, p.beneficiaire_id,
              wo.prenom AS owner_prenom, wo.nom AS owner_nom,
              rwu.prenom AS related_prenom, rwu.nom AS related_nom,
              up.prenom AS payeur_prenom, up.nom AS payeur_nom,
              ub.prenom AS beneficiaire_prenom, ub.nom AS beneficiaire_nom,
              CASE
                WHEN wt.transaction_type = 'topup' THEN 'recharge_wallet'
                WHEN wt.transaction_type = 'payment_out' AND wt.payment_id IS NULL THEN 'retrait_wallet'
                WHEN wt.transaction_type = 'payment_out' AND wt.payment_id IS NOT NULL THEN 'paiement_envoye_client'
                WHEN wt.transaction_type = 'payment_in' THEN 'paiement_recu_freelance'
                WHEN wt.transaction_type = 'platform_fee' THEN 'commission_admin'
                ELSE wt.transaction_type
              END AS transaction_label
       FROM wallet_transactions wt
       INNER JOIN wallets w ON w.id = wt.wallet_id
       LEFT JOIN wallets rw ON rw.id = wt.related_wallet_id
       LEFT JOIN users wo ON wo.id = w.owner_user_id
       LEFT JOIN users rwu ON rwu.id = rw.owner_user_id
       LEFT JOIN paiements p ON p.id = wt.payment_id
       LEFT JOIN users up ON up.id = p.payeur_id
       LEFT JOIN users ub ON ub.id = p.beneficiaire_id
       ${where.length > 0 ? `WHERE ${where.join(' AND ')}` : ''}
       ORDER BY wt.id DESC
       LIMIT 200`,
      params
    );

    return {
      items: rows.map((row) => ({
        ...row,
        amount: Number(row.amount || 0),
        actor_name: row.owner_user_id ? `${row.owner_prenom || ''} ${row.owner_nom || ''}`.trim() : '',
        target_name: row.related_owner_user_id ? `${row.related_prenom || ''} ${row.related_nom || ''}`.trim() : '',
        polite_message:
          row.transaction_label === 'commission_admin'
            ? 'Commission de plateforme créditée vers Administrateur.'
            : row.transaction_label === 'paiement_envoye_client'
              ? `Paiement effectué par ${`${row.payeur_prenom || ''} ${row.payeur_nom || ''}`.trim()} vers ${`${row.beneficiaire_prenom || ''} ${row.beneficiaire_nom || ''}`.trim()}.`
              : row.transaction_label === 'paiement_recu_freelance'
                ? `Paiement reçu par ${`${row.beneficiaire_prenom || ''} ${row.beneficiaire_nom || ''}`.trim()} de la part de ${`${row.payeur_prenom || ''} ${row.payeur_nom || ''}`.trim()}.`
                : row.transaction_label === 'recharge_wallet'
                  ? `Rechargement du wallet de ${`${row.owner_prenom || ''} ${row.owner_nom || ''}`.trim()}.`
                  : 'Opération BridgeWallet enregistrée.',
      })),
    };
  },

  async createPayment(userId, payload) {
    const amount = Number(payload.montant || 0);
    if (!Number.isFinite(amount) || amount <= 0) throw badRequest('Payment amount must be greater than 0');

    const method = String(payload.methode || 'wallet_transfer');
    if (!PAYMENT_METHODS.includes(method)) throw badRequest('Unsupported payment method');
    await verifyAccountPassword(userId, payload.account_password);

    const mission = await getMissionForPayment(payload.mission_id);
    if (Number(mission.auteur_id) !== Number(userId)) throw forbidden('Only mission owner can pay');
    if (!['en_cours', 'terminee'].includes(String(mission.statut || ''))) {
      throw badRequest('Mission must be active to process payment');
    }

    const beneficiaryId = Number(payload.beneficiaire_id || 0);
    if (!Number.isFinite(beneficiaryId) || beneficiaryId <= 0) throw badRequest('beneficiaire_id is required');
    await ensureFreelanceParticipant(payload.mission_id, beneficiaryId);

    const payerWallet = await ensureUserWallet(userId);
    const freelancerWallet = await ensureUserWallet(beneficiaryId);
    const adminCommissionWallet = await ensureAdminCommissionWallet();

    const payerBalance = Number(payerWallet.balance || 0);
    if (payerBalance < amount) throw badRequest('Insufficient wallet balance');

    const commission = Number((amount * ADMIN_FEE_RATE).toFixed(2));
    const netAmount = Number((amount - commission).toFixed(2));
    const reference = `PAY-${Date.now()}-${randomUUID().slice(0, 6)}`;

    await pool.query('START TRANSACTION');
    try {
      const [paymentResult] = await pool.query(
        `INSERT INTO paiements (mission_id, payeur_id, beneficiaire_id, montant, devise, methode, statut, reference_externe)
         VALUES (?, ?, ?, ?, 'MGA', ?, 'complete', ?)`,
        [Number(payload.mission_id), Number(userId), beneficiaryId, amount, method, reference]
      );

      await pool.query('UPDATE wallets SET balance = balance - ? WHERE id = ?', [amount, Number(payerWallet.id)]);
      await pool.query('UPDATE wallets SET balance = balance + ? WHERE id = ?', [netAmount, Number(freelancerWallet.id)]);
      await pool.query('UPDATE wallets SET balance = balance + ? WHERE id = ?', [commission, Number(adminCommissionWallet.id)]);

      await saveTransaction({
        walletId: payerWallet.id,
        relatedWalletId: freelancerWallet.id,
        transactionType: 'payment_out',
        amount,
        method,
        status: 'completed',
        paymentId: Number(paymentResult.insertId),
        note: `Paiement mission #${Number(payload.mission_id)}`,
      });
      await saveTransaction({
        walletId: freelancerWallet.id,
        relatedWalletId: payerWallet.id,
        transactionType: 'payment_in',
        amount: netAmount,
        method,
        status: 'completed',
        paymentId: Number(paymentResult.insertId),
        note: `Paiement recu mission #${Number(payload.mission_id)}`,
      });
      await saveTransaction({
        walletId: adminCommissionWallet.id,
        relatedWalletId: payerWallet.id,
        transactionType: 'platform_fee',
        amount: commission,
        method,
        status: 'completed',
        paymentId: Number(paymentResult.insertId),
        note: `Commission 5% mission #${Number(payload.mission_id)}`,
      });

      await pool.query('COMMIT');

      return {
        id: Number(paymentResult.insertId),
        mission_id: Number(payload.mission_id),
        payeur_id: Number(userId),
        beneficiaire_id: beneficiaryId,
        montant: amount,
        devise: 'MGA',
        methode: method,
        statut: 'complete',
        reference_externe: reference,
        commission_amount: commission,
        net_amount: netAmount,
      };
    } catch (error) {
      await pool.query('ROLLBACK');
      throw error;
    }
  },

  async getPaymentById(userId, paymentId) {
    const [rows] = await pool.query(
      `SELECT p.id, p.mission_id, p.payeur_id, p.beneficiaire_id, p.montant, p.devise, p.methode, p.statut, p.reference_externe, p.created_at,
              up.prenom AS payeur_prenom, up.nom AS payeur_nom,
              ub.prenom AS beneficiaire_prenom, ub.nom AS beneficiaire_nom,
              m.titre AS mission_titre
       FROM paiements p
       INNER JOIN users up ON up.id = p.payeur_id
       INNER JOIN users ub ON ub.id = p.beneficiaire_id
       INNER JOIN missions m ON m.id = p.mission_id
       WHERE p.id = ?
       LIMIT 1`,
      [Number(paymentId)]
    );
    if (rows.length === 0) throw notFound('Payment not found');
    const row = rows[0];
    
    const isAdmin = await isAdminUser(userId);
    
    if (!isAdmin && Number(row.payeur_id) !== Number(userId) && Number(row.beneficiaire_id) !== Number(userId)) {
      throw forbidden('You cannot access this payment');
    }
    
    return {
      ...row,
      montant: Number(row.montant || 0),
      client_name: `${row.payeur_prenom || ''} ${row.payeur_nom || ''}`.trim(),
      freelance_name: `${row.beneficiaire_prenom || ''} ${row.beneficiaire_nom || ''}`.trim(),
      mission_titre: row.mission_titre || `Mission #${row.mission_id}`,
    };
  },

  async getPaymentReceipt(userId, paymentId) {
    const payment = await this.getPaymentById(userId, paymentId);
    const gross = Number(payment.montant || 0);
    const commission = Number((gross * ADMIN_FEE_RATE).toFixed(2));
    const net = Number((gross - commission).toFixed(2));
    const lines = buildReceiptText({
      ...payment,
      reference: payment.reference_externe || `PAY-${payment.id}`,
      commission_amount: commission,
      net_amount: net,
    });
    return {
      filename: `receipt-${payment.id}.pdf`,
      mimeType: 'application/pdf',
      content: createSimplePdf(lines),
    };
  },
};
