// src/features/app/NewsView.jsx

import { useMemo, useState } from 'react';
import { Panel } from '../../components/ui/Panel.jsx';
import { PageSection } from '../../components/ui/PageSection.jsx';
import { EmptyState } from '../../components/ui/EmptyState.jsx';
import { IconButton } from '../../components/ui/IconButton.jsx';
import {
  BookmarkIcon, BriefcaseIcon, CheckIcon, CoinIcon, EyeIcon,
  LocationIcon, MessageIcon, ScaleIcon, ScrollIcon, SendIcon,
  SparkIcon, StarIcon, SwordIcon, UserIcon,
} from '../../components/ui/icons.jsx';
import { formatDate, formatDateRange, formatDateTime } from '../../utils/date.js';
import { resolvePhotoUrl } from '../../utils/url.js';
import { getFreelanceRateLabel, getFreelanceRateValue } from '../../utils/freelanceRates.js';

/* ─── helpers ──────────────────────────────────────────────── */

function formatUserName(person) {
  return [person?.prenom, person?.nom].filter(Boolean).join(' ').trim();
}

function excerpt(value, maxLength = 50) {
  const normalized = String(value || '').replace(/\s+/g, ' ').trim();
  if (!normalized) return 'Non renseigné';
  if (normalized.length <= maxLength) return normalized;
  return `${normalized.slice(0, maxLength).trimEnd()}…`;
}

/* ─── StatChip ──────────────────────────────────────────────── */

function StatChip({ icon, label, value, tone = 'slate' }) {
  const toneClass =
    tone === 'blue'   ? 'border-blue-100   bg-blue-50/80   text-blue-600'   :
    tone === 'violet' ? 'border-violet-100 bg-violet-50/80 text-violet-600' :
    tone === 'rose'   ? 'border-rose-100   bg-rose-50/80   text-rose-600'   :
    tone === 'emerald'? 'border-emerald-100 bg-emerald-50/80 text-emerald-600' :
                        'border-slate-200   bg-white/70     text-slate-600';

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold tracking-wide ${toneClass}`}>
      {icon}
      <span className="text-slate-500 font-medium">{label}</span>
      <span className="font-bold text-slate-800">{value}</span>
    </span>
  );
}

/* ─── EngagementChip ────────────────────────────────────────── */

function EngagementChip({ score = 0 }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-100 bg-emerald-50/80 px-2.5 py-1 text-[11px] font-semibold text-emerald-600" title="Score d'engagement">
      <ScaleIcon className="h-3 w-3" />
      <span className="font-bold text-emerald-700">{score}</span>
    </span>
  );
}

/* ─── TypeBadge ─────────────────────────────────────────────── */

function TypeBadge({ icon, label, tone = 'slate' }) {
  const toneClass =
    tone === 'blue'    ? 'border-blue-100/80   bg-blue-50/60   text-blue-600'    :
    tone === 'emerald' ? 'border-emerald-100/80 bg-emerald-50/60 text-emerald-600' :
    tone === 'violet'  ? 'border-violet-100/80  bg-violet-50/60  text-violet-600'  :
    tone === 'rose'    ? 'border-rose-100/80    bg-rose-50/60    text-rose-600'    :
    tone === 'amber'   ? 'border-amber-100/80   bg-amber-50/60   text-amber-600'   :
                         'border-slate-200/80   bg-white/70      text-slate-500';

  return (
    <div className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest backdrop-blur-sm ${toneClass}`}>
      {icon}
      {label}
    </div>
  );
}

/* ─── AvatarBadge ───────────────────────────────────────────── */

function AvatarBadge({ name, photoUrl, tone = 'blue', size = 'md' }) {
  const [avatarError, setAvatarError] = useState(false);
  const initials = useMemo(() => {
    const trimmed = String(name || '').trim();
    if (!trimmed) return 'ME';
    return trimmed.split(' ').filter(Boolean).slice(0, 2)
      .map((part) => part[0]?.toUpperCase() || '').join('');
  }, [name]);

  const toneClass =
    tone === 'violet' ? 'bg-violet-50 text-violet-700 ring-violet-200/80' :
                        'bg-blue-50   text-blue-700   ring-blue-200/80';

  const sizeClass = size === 'lg' ? 'h-14 w-14 text-base rounded-2xl' : 'h-11 w-11 text-sm rounded-xl';

  const resolvedUrl = resolvePhotoUrl(photoUrl || '');
  return (
    <div className={`flex shrink-0 items-center justify-center overflow-hidden ring-2 transition-all duration-200 hover:ring-4 ${sizeClass} ${toneClass}`}>
      {resolvedUrl && !avatarError ? (
        <img
          src={resolvedUrl}
          alt={name || 'Photo de profil'}
          className="h-full w-full object-cover"
          onError={() => setAvatarError(true)}
        />
      ) : (
        <span className="font-semibold">{initials}</span>
      )}
    </div>
  );
}

/* ─── FollowButton ──────────────────────────────────────────── */

function FollowButton({ isFollowed, onToggle }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-all duration-200 active:scale-95 ${
        isFollowed
          ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200 hover:bg-emerald-100 hover:ring-emerald-300'
          : 'bg-slate-900 text-white shadow-sm hover:bg-slate-800 active:bg-slate-950'
      }`}
    >
      {isFollowed ? (
        <>
          <CheckIcon className="h-3.5 w-3.5" />
          Suivi
        </>
      ) : (
        <>
          <BookmarkIcon className="h-3.5 w-3.5" />
          Suivre
        </>
      )}
    </button>
  );
}

/* ─── ProfileActions ────────────────────────────────────────── */

function ProfileActions({ freelancer, currentUserId, isFollowed, handleContactFreelancer, handleViewFreelancerProfile, handleToggleFollow, workspaceKind }) {
  const isSelf = Number(freelancer.id) === Number(currentUserId);
  return (
    <div className="mt-5 flex flex-wrap items-center gap-2 pt-4 border-t border-slate-100">
      {!isSelf && workspaceKind !== 'admin' && (
        <IconButton type="button" title="Message" aria-label="Message"
          onClick={() => handleContactFreelancer(freelancer.id, freelancer.prenom || freelancer.nom)}
          className="hover:bg-blue-50 hover:text-blue-600 transition-all duration-150"
        >
          <MessageIcon className="h-4.5 w-4.5" />
        </IconButton>
      )}
      <IconButton type="button" title="Voir profil" aria-label="Voir profil"
        onClick={() => handleViewFreelancerProfile(freelancer.id)}
        className="hover:bg-slate-100 transition-all duration-150"
      >
        <UserIcon className="h-4.5 w-4.5" />
      </IconButton>
      {!isSelf && workspaceKind !== 'admin' && (
        <FollowButton
          isFollowed={isFollowed}
          onToggle={() => handleToggleFollow(freelancer)}
        />
      )}
    </div>
  );
}

/* ─── Card wrapper avec animation staggerée ─────────────────── */

function AnimatedCard({ index = 0, children }) {
  return (
    <div
      className="animate-fade-in-up"
      style={{
        animationDelay: `${Math.min(index * 60, 300)}ms`,
        animationFillMode: 'both',
      }}
    >
      {children}
    </div>
  );
}

/* ─── FreelancerCard ────────────────────────────────────────── */

function FreelancerCard({ freelancer, currentUserId, handleContactFreelancer, handleViewFreelancerProfile, isFollowed, handleToggleFollow, workspaceKind }) {
  // Affichage de TOUS les domaines sans limitation
  const allDomains = (freelancer.domaines || []).join(', ');
  // Affichage de TOUTES les compétences sans limitation
  const allSkills = (freelancer.competences || []).join(', ');
  const fullName       = `${freelancer.prenom || ''} ${freelancer.nom || ''}`.trim();
  const ratePeriodLabel = getFreelanceRateLabel(freelancer.tarif_type || freelancer.freelanceProfile?.tarif_type);
  const rateValue       = getFreelanceRateValue(freelancer.freelanceProfile || freelancer, freelancer.tarif_type || freelancer.freelanceProfile?.tarif_type);

  return (
    <Panel className="group overflow-hidden rounded-2xl border border-slate-200/80 bg-white/90 p-0 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_20px_40px_-12px_rgba(15,23,42,0.12)]">
      {/* Header */}
      <div className="border-b border-slate-100/80 bg-gradient-to-br from-blue-50/30 via-white to-white px-5 py-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex min-w-0 flex-1 items-start gap-3.5">
            <AvatarBadge name={fullName} photoUrl={freelancer.photo_profil_url} tone="blue" />
            <div className="min-w-0 flex-1">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-blue-200/60 bg-blue-50/80 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-blue-700 backdrop-blur-sm">
                <SparkIcon className="h-3 w-3" />
                Freelance
              </div>
              <h3 className="mt-2 break-words text-lg font-bold tracking-tight text-slate-900 transition-colors duration-200 group-hover:text-blue-700">
                {fullName || 'Freelance'}
              </h3>
              <p className="mt-0.5 text-sm font-medium text-slate-500">{freelancer.titre_professionnel}</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/70 bg-white/70 px-2.5 py-1 text-xs font-medium text-slate-700 backdrop-blur-sm">
              <StarIcon className="h-3 w-3 text-amber-500" />
              <span>{freelancer.note_moyenne || 0}/5</span>
            </div>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/70 bg-white/70 px-2.5 py-1 text-xs font-medium text-slate-700 backdrop-blur-sm">
              <div className={`h-1.5 w-1.5 rounded-full ${
                (freelancer.freelanceProfile?.engagement_score || freelancer.engagement_score || 0) >= 80 ? 'bg-emerald-500' :
                (freelancer.freelanceProfile?.engagement_score || freelancer.engagement_score || 0) >= 60 ? 'bg-amber-500' : 'bg-slate-400'
              }`} />
              <span>Engagement {freelancer.freelanceProfile?.engagement_score || freelancer.engagement_score || 0}%</span>
            </div>
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="px-5 pb-5 pt-4">
        <p className="text-sm leading-relaxed text-slate-600 line-clamp-3">{freelancer.description}</p>
        
        {/* Section informations - chaque élément sur sa propre ligne avec TOUS les contenus */}
        <div className="mt-4 space-y-3">
          {/* Domaines - ligne complète avec TOUS les domaines */}
          <div className="flex items-start gap-2.5 text-sm">
            <div className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-blue-50">
              <SparkIcon className="h-3.5 w-3.5 text-blue-600" />
            </div>
            <div className="flex flex-col gap-1 flex-1">
              <span className="font-semibold text-slate-800">Domaines</span>
              <div className="flex flex-wrap gap-1.5">
                {(freelancer.domaines || []).map((domaine, index) => (
                  <span key={index} className="inline-block rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-medium text-blue-700 border border-blue-100">
                    {domaine}
                  </span>
                ))}
                {(!freelancer.domaines || freelancer.domaines.length === 0) && (
                  <span className="text-slate-400 italic">Non renseigné</span>
                )}
              </div>
            </div>
          </div>

          {/* Compétences - ligne complète avec TOUTES les compétences */}
          <div className="flex items-start gap-2.5 text-sm">
            <div className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-emerald-50">
              <CheckIcon className="h-3.5 w-3.5 text-emerald-600" />
            </div>
            <div className="flex flex-col gap-1 flex-1">
              <span className="font-semibold text-slate-800">Compétences</span>
              <div className="flex flex-wrap gap-1.5">
                {(freelancer.competences || []).map((competence, index) => (
                  <span key={index} className="inline-block rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700 border border-emerald-100">
                    {competence}
                  </span>
                ))}
                {(!freelancer.competences || freelancer.competences.length === 0) && (
                  <span className="text-slate-400 italic">Non renseigné</span>
                )}
              </div>
            </div>
          </div>

          {/* Tarif - ligne complète */}
          <div className="flex items-start gap-2.5 text-sm">
            <div className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-amber-50">
              <CoinIcon className="h-3.5 w-3.5 text-amber-600" />
            </div>
            <div className="flex flex-col gap-1 flex-1">
              <span className="font-semibold text-slate-800">Tarif</span>
              <div>
                {rateValue > 0 ? (
                  <span className="inline-flex items-center gap-1 rounded-lg bg-amber-50 px-2.5 py-1 text-sm font-semibold text-amber-700 border border-amber-100">
                    {rateValue.toLocaleString()} Ar
                    <span className="text-xs font-normal text-amber-600">/ {ratePeriodLabel}</span>
                  </span>
                ) : (
                  <span className="text-slate-400 italic">Non renseigné</span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Localisation */}
        <div className="mt-4">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/70 bg-white/70 px-3 py-1.5 text-xs font-medium text-slate-700 backdrop-blur-sm">
            <LocationIcon className="h-3 w-3" />
            {freelancer.location?.pays || 'Madagascar'}
          </div>
        </div>

        {/* Actions */}
        <ProfileActions
          freelancer={freelancer}
          currentUserId={currentUserId}
          isFollowed={isFollowed}
          handleContactFreelancer={handleContactFreelancer}
          handleViewFreelancerProfile={handleViewFreelancerProfile}
          handleToggleFollow={handleToggleFollow}
          workspaceKind={workspaceKind}
        />
      </div>
    </Panel>
  );
}

/* ─── ClientCard ────────────────────────────────────────────── */

/* ─── ClientCard ────────────────────────────────────────────── */

function ClientCard({ client, currentUserId, isFollowed, handleToggleFollowClient, handleContactClient, workspaceKind, allMissions = [] }) {
  const displayName = client.clientProfile?.nom_affichage || `${client.prenom || ''} ${client.nom || ''}`.trim();
  const isSelf = Number(client.id) === Number(currentUserId);
  
  // Calculer les missions du client à partir de toutes les missions disponibles
  const clientMissions = allMissions.filter((mission) => Number(mission.owner?.id) === Number(client.id));
  const totalMissions = clientMissions.length;
  const missionsEnCours = clientMissions.filter((m) => m.statut === 'en_cours' || m.statut === 'ouverte').length;

  return (
    <Panel className="group overflow-hidden rounded-2xl border border-slate-200/80 bg-white/90 p-0 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_20px_40px_-12px_rgba(16,185,129,0.15)]">
      {/* Header */}
      <div className="border-b border-slate-100/80 bg-gradient-to-br from-emerald-50/30 via-white to-white px-5 py-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex min-w-0 flex-1 items-start gap-3.5">
            <AvatarBadge name={displayName} photoUrl={client.photo_profil_url} tone="violet" />
            <div className="min-w-0 flex-1">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200/60 bg-emerald-50/80 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-emerald-700 backdrop-blur-sm">
                <UserIcon className="h-3 w-3" />
                Client
              </div>
              <h3 className="mt-2 break-words text-lg font-bold tracking-tight text-slate-900 transition-colors duration-200 group-hover:text-emerald-700">
                {displayName || 'Profil client'}
              </h3>
              {/* Afficher un badge "Vous" si c'est le profil de l'utilisateur courant */}
              {isSelf && (
                <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600 mt-1.5">
                  <UserIcon className="h-2.5 w-2.5" />
                  Vous
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="px-5 pb-5 pt-4">
        <p className="text-sm leading-relaxed text-slate-600 line-clamp-3">
          {client.bio || 'Ce client est disponible pour présenter ses besoins et publier de nouvelles missions.'}
        </p>

        {/* Stats grid - maintenant avec les vraies valeurs */}
        <div className="mt-4 grid grid-cols-2 gap-3">
          <div className="group/stat rounded-xl border border-slate-100 bg-gradient-to-br from-slate-50/50 to-white p-3 text-center transition-all duration-200 hover:border-emerald-200 hover:bg-emerald-50/20 hover:shadow-sm">
            <BriefcaseIcon className="mx-auto h-5 w-5 text-emerald-500 transition-transform duration-200 group-hover/stat:scale-110" />
            <p className="mt-2 text-[11px] font-semibold uppercase tracking-wide text-slate-500">Missions totales</p>
            <p className="mt-1 text-2xl font-bold tracking-tight text-slate-900">{totalMissions}</p>
          </div>
          <div className="group/stat rounded-xl border border-slate-100 bg-gradient-to-br from-slate-50/50 to-white p-3 text-center transition-all duration-200 hover:border-emerald-200 hover:bg-emerald-50/20 hover:shadow-sm">
            <div className="mx-auto flex h-5 w-5 items-center justify-center">
              <span className="text-lg leading-none">📋</span>
            </div>
            <p className="mt-2 text-[11px] font-semibold uppercase tracking-wide text-slate-500">Missions en cours</p>
            <p className="mt-1 text-2xl font-bold tracking-tight text-emerald-600">{missionsEnCours}</p>
          </div>
        </div>

        {/* Localisation */}
        <div className="mt-4">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/70 bg-white/70 px-3 py-1.5 text-xs font-medium text-slate-700 backdrop-blur-sm">
            <LocationIcon className="h-3 w-3" />
            {client.location?.pays || 'Madagascar'}
          </div>
        </div>

        {/* Actions - Masquer le bouton Suivre si c'est l'utilisateur lui-même */}
        {workspaceKind !== 'admin' && !isSelf && (
          <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4">
            <IconButton 
              type="button" 
              title="Message" 
              aria-label="Message"
              onClick={() => handleContactClient(client.id, displayName)}
              className="transition-all duration-200 hover:scale-110 hover:bg-emerald-50 hover:text-emerald-600"
            >
              <MessageIcon className="h-4.5 w-4.5" />
            </IconButton>
            <FollowButton
              isFollowed={isFollowed}
              onToggle={() => handleToggleFollowClient(client)}
            />
          </div>
        )}
        
        {/* Afficher seulement le message pour son propre profil */}
        {workspaceKind !== 'admin' && isSelf && (
          <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4">
            <div className="text-xs text-slate-400 italic">C'est votre profil</div>
          </div>
        )}
      </div>
    </Panel>
  );
}

/* ─── NewsArticleCard ───────────────────────────────────────── */

function NewsArticleCard({ article }) {
  const published = article.published_at ? formatDateTime(article.published_at) : '';
  return (
    <Panel className="group overflow-hidden p-0 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_8px_32px_rgba(15,23,42,0.06)]">
      <div className="border-b border-slate-100 bg-gradient-to-br from-slate-50/60 via-white to-white px-5 py-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <TypeBadge icon={<ScrollIcon className="h-3 w-3" />} label="Actualité" tone="slate" />
            <h3 className="mt-2 break-words text-[15px] font-bold tracking-tight text-slate-900">{article.titre}</h3>
          </div>
          {published && (
            <span className="shrink-0 rounded-full border border-slate-100 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-400">
              {published}
            </span>
          )}
        </div>
      </div>
      <div className="px-5 py-4">
        <p className="line-clamp-6 whitespace-pre-wrap text-sm leading-relaxed text-slate-600">{article.contenu}</p>
      </div>
    </Panel>
  );
}

/* ─── PortfolioNewsCard ─────────────────────────────────────── */

function PortfolioNewsCard({ item, owner, handleViewPortfolio, handleTogglePortfolioLike, handleViewFreelancerProfile }) {
  const fullName = formatUserName(owner);
  const imageUrl = resolvePhotoUrl(item.image_url || item.media_url || '');
  const liked    = Boolean(item.liked_by_me);

  return (
    <Panel className="group overflow-hidden p-0 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_8px_32px_rgba(244,63,94,0.07)]">
      {/* Header */}
      <div className="flex items-start justify-between gap-3 border-b border-slate-100 bg-gradient-to-br from-rose-50/30 via-white to-white px-5 py-4">
        <div className="min-w-0">
          <TypeBadge icon={<EyeIcon className="h-3 w-3" />} label="Portfolio" tone="rose" />
          <h3 className="mt-2 break-words text-[15px] font-bold tracking-tight text-slate-900">
            {item.titre || 'Projet sans titre'}
          </h3>
          <p className="mt-0.5 text-sm font-medium text-slate-500">{fullName || 'Freelance'}</p>
        </div>
        <button
          type="button"
          title="Voir profil"
          aria-label="Voir profil"
          onClick={() => handleViewFreelancerProfile?.(owner.id)}
          className="transition-transform duration-200 hover:scale-105 active:scale-95"
        >
          <AvatarBadge name={fullName} photoUrl={owner.photo_profil_url} />
        </button>
      </div>

      {/* Image */}
      <div className="relative h-56 bg-gradient-to-br from-slate-50 to-slate-100 p-3 sm:h-64 sm:p-4">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={item.titre}
            className="h-full w-full rounded-xl object-contain transition-transform duration-500 group-hover:scale-[1.01]"
          />
        ) : (
          <div className="flex h-full items-center justify-center rounded-xl border border-dashed border-slate-200 text-sm text-slate-400">
            Aucune image disponible pour cette réalisation.
          </div>
        )}
      </div>

      {/* Meta */}
      <div className="px-5 pb-5 pt-4">
        <div className="flex flex-wrap gap-1.5 text-xs">
          {item.periode && (
            <span className="rounded-full border border-slate-100 bg-slate-50 px-2.5 py-1 font-medium text-slate-600">
              {item.periode}
            </span>
          )}
          {item.domaine && (
            <span className="rounded-full border border-rose-100 bg-rose-50/60 px-2.5 py-1 font-medium text-rose-600">
              {item.domaine}
            </span>
          )}
        </div>

        <div className="mt-3 space-y-1.5 text-[12px] text-slate-600">
          <p><span className="font-semibold text-slate-800">Contexte :</span> {excerpt(item.contexte, 60)}</p>
          <p><span className="font-semibold text-slate-800">Compétences :</span> {excerpt(item.outils_competences, 60)}</p>
          <p><span className="font-semibold text-slate-800">Rôle :</span> {excerpt(item.role_precis, 60)}</p>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4">
          <button
            type="button"
            title={liked ? 'Retirer le feu' : 'Envoyer le feu'}
            aria-label={liked ? 'Retirer le feu' : 'Envoyer le feu'}
            aria-pressed={liked}
            onClick={() => handleTogglePortfolioLike?.(item.id, owner.id)}
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-semibold transition-all duration-200 active:scale-95 ${
              liked
                ? 'bg-blue-50 text-blue-700 ring-1 ring-blue-200 hover:bg-blue-100'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            <span className={`text-base leading-none transition-transform duration-200 ${liked ? 'scale-110' : 'opacity-50'}`}>🔥</span>
            <span>{Number(item.likes_count || 0)}</span>
          </button>
          <button
            type="button"
            onClick={() => handleViewPortfolio?.(owner.id, item.id)}
            className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition-all duration-200 hover:bg-slate-800 active:scale-95"
          >
            <EyeIcon className="h-3.5 w-3.5" />
            Voir le projet
          </button>
        </div>
      </div>
    </Panel>
  );
}

/* ─── MissionCard ───────────────────────────────────────────── */

function MissionCard({ mission, setView, currentUser, workspaceKind, handleApplyToMission, handleOpenMission }) {
  const statusColors = {
    ouverte:   'border-emerald-100 bg-emerald-50/70 text-emerald-700',
    en_cours:  'border-blue-100   bg-blue-50/70   text-blue-700',
    fermee:    'border-slate-200  bg-slate-50/70  text-slate-500',
    terminee:  'border-slate-200  bg-slate-50/70  text-slate-500',
  };
  const statusClass = statusColors[mission.statut] || statusColors.fermee;

  return (
    <Panel className="group overflow-hidden p-0 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_8px_32px_rgba(109,40,217,0.07)]">
      {/* Header */}
      <div className="border-b border-slate-100 bg-gradient-to-br from-violet-50/30 via-white to-white px-5 py-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <TypeBadge icon={<BriefcaseIcon className="h-3 w-3" />} label="Mission" tone="violet" />
            <h3 className="mt-2 break-words text-[15px] font-bold tracking-tight text-slate-900">{mission.titre}</h3>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold capitalize ${statusClass}`}>
              <SwordIcon className="h-3 w-3" />
              {mission.statut}
            </span>
            {workspaceKind === 'freelance' &&
              mission.statut === 'ouverte' &&
              Number(mission.owner?.id) !== Number(currentUser?.id) &&
              !(mission.participants || []).some((p) => Number(p.id) === Number(currentUser?.id)) && (
              <button
                type="button"
                title="Candidater"
                aria-label="Candidater"
                onClick={async () => { await handleApplyToMission?.(mission.id); }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition-all duration-200 hover:bg-slate-800 active:scale-95"
              >
                <SendIcon className="h-3.5 w-3.5" />
                Candidater
              </button>
            )}
            {workspaceKind === 'admin' && (
              <IconButton type="button" title="Voir la mission" aria-label="Voir la mission"
                onClick={() => handleOpenMission?.(mission.id) || setView('missions')}
                className="hover:bg-violet-50 hover:text-violet-600 transition-all duration-150"
              >
                <EyeIcon className="h-4 w-4" />
              </IconButton>
            )}
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="px-5 pb-5 pt-4">
        <p className="text-sm leading-relaxed text-slate-600">{mission.description}</p>
        <div className="mt-4 flex flex-wrap gap-1.5">
          <StatChip icon={<BriefcaseIcon className="h-3 w-3" />} label="Domaine" value={mission.domaine || 'N/A'} tone="violet" />
          <StatChip icon={<LocationIcon className="h-3 w-3" />} label="Pays" value={mission.pays || 'Madagascar'} tone="blue" />
        </div>
        <div className="mt-4 space-y-1 text-sm text-slate-600">
          <p>
            <span className="font-semibold text-slate-800">Publication :</span>{' '}
            {formatDate(mission.date_publication, 'Date non définie')}
          </p>
          <p>
            <span className="font-semibold text-slate-800">Période :</span>{' '}
            {formatDateRange(mission.date_debut_prevue, mission.date_fin_prevue)}
          </p>
        </div>
        <div className="mt-5 border-t border-slate-100 pt-4">
          <button
            type="button"
            onClick={() => setView('missions')}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-sm transition-all duration-200 hover:border-slate-300 hover:bg-slate-50 active:scale-95"
          >
            <BriefcaseIcon className="h-3.5 w-3.5" />
            Voir toutes les missions
          </button>
        </div>
      </div>
    </Panel>
  );
}

/* ─── NewsView ──────────────────────────────────────────────── */

export function NewsView({
  news = [], freelancers, clients = [], missions, currentUser, workspaceKind,
  handleContactFreelancer, handleContactClient, handleViewFreelancerProfile,
  handleToggleFollow, handleToggleFollowClient, followedFreelancers, followedClients = [],
  handleApplyToMission, handleViewPortfolio, handleTogglePortfolioLike, handleOpenMission, setView,
}) {
  const visibleFreelances = freelancers.filter((item) => item.visible_dans_actualites);
  const allFreelances     = Array.isArray(freelancers) ? freelancers : [];
  const visibleMissions   = missions.filter((item) => item.visible_dans_actualites);

  const portfolioOwners = [
    ...allFreelances,
    ...(currentUser?.freelanceProfile
      ? [{ ...currentUser, freelanceProfile: currentUser.freelanceProfile, photo_profil_url: currentUser.photo_profil_url, nom: currentUser.nom, prenom: currentUser.prenom }]
      : []),
  ];

  const portfolioItemMap = new Map();
  for (const freelancer of portfolioOwners) {
    const items = freelancer.freelanceProfile?.portfolio || freelancer.portfolio || [];
    for (const item of items) {
      if (!item?.id) continue;
      portfolioItemMap.set(String(item.id), { owner: freelancer, item });
    }
  }

  const portfolioItems = [...portfolioItemMap.values()].sort(
    (a, b) => new Date(b.item.created_at || 0) - new Date(a.item.created_at || 0)
  );

  const feedItems = [];
  for (const article of news) feedItems.push({ type: 'news', data: article });
  for (const entry of portfolioItems) feedItems.push({ type: 'portfolio', data: entry });

  const maxLength = Math.max(visibleFreelances.length, clients.length, visibleMissions.length);
  for (let i = 0; i < maxLength; i++) {
    if (visibleFreelances[i]) feedItems.push({ type: 'freelancer', data: visibleFreelances[i] });
    if (clients[i])           feedItems.push({ type: 'client',     data: clients[i] });
    if (visibleMissions[i])   feedItems.push({ type: 'mission',    data: visibleMissions[i] });
  }

  return (
    <PageSection title="Accueil">
      <div className="mx-auto grid w-full max-w-2xl gap-4 px-0 sm:px-2">
        {feedItems.length > 0 ? (
          feedItems.map((item, index) => {
            const key = `${item.type}-${item.data?.id ?? item.data?.item?.id ?? index}-${index}`;
            return (
              <AnimatedCard key={key} index={index}>
                {item.type === 'news' && (
                  <NewsArticleCard article={item.data} />
                )}
                {item.type === 'portfolio' && (
                  <PortfolioNewsCard
                    item={item.data.item}
                    owner={item.data.owner}
                    handleViewPortfolio={handleViewPortfolio}
                    handleTogglePortfolioLike={handleTogglePortfolioLike}
                    handleViewFreelancerProfile={handleViewFreelancerProfile}
                  />
                )}
                {item.type === 'freelancer' && (
                  <FreelancerCard
                    freelancer={item.data}
                    currentUserId={currentUser?.id}
                    handleContactFreelancer={handleContactFreelancer}
                    handleViewFreelancerProfile={handleViewFreelancerProfile}
                    handleToggleFollow={handleToggleFollow}
                    workspaceKind={workspaceKind}
                    isFollowed={followedFreelancers.some((f) => f.id === item.data.id)}
                  />
                )}
                {item.type === 'client' && (
                  <ClientCard
                    client={item.data}
                    currentUserId={currentUser?.id} 
                    handleContactClient={handleContactClient}
                    handleToggleFollowClient={handleToggleFollowClient}
                    workspaceKind={workspaceKind}
                    isFollowed={followedClients.some((f) => f.id === item.data.id)}
                    allMissions={missions}
                  />
                )}
                {item.type === 'mission' && (
                  <MissionCard
                    mission={item.data}
                    setView={setView}
                    currentUser={currentUser}
                    workspaceKind={workspaceKind}
                    handleApplyToMission={handleApplyToMission}
                    handleOpenMission={handleOpenMission}
                  />
                )}
              </AnimatedCard>
            );
          })
        ) : (
          <EmptyState title="Aucun contenu" text="Aucun profil ou mission à afficher." />
        )}
      </div>
    </PageSection>
  );
}