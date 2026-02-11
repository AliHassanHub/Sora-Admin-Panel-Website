import React, { memo, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Users as UsersIcon } from 'lucide-react';
import Skeleton from './Skeleton';
import type { Payment, User, Video } from '../../types';
import RowActionMenu from './RowActionMenu';

export type MobileTableCardType = 'users' | 'videos' | 'payments' | 'generations';

type Action = React.ComponentProps<typeof RowActionMenu>['actions'][number];

type CommonProps = {
  index?: number;
  actions?: Action[];
  actionsDisabled?: boolean;
};

type UsersCardProps = {
  type: 'users';
  item: User;
} & CommonProps;

type VideosCardProps = {
  type: 'videos';
  item: Video;
} & CommonProps;

type PaymentsCardProps = {
  type: 'payments';
  item: Payment;
} & CommonProps;

type Props = UsersCardProps | VideosCardProps | PaymentsCardProps;

const cardMotion = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 }
};

const Field = memo(function Field({
  label,
  value
}: {
  label: string;
  value: React.ReactNode;
}) {
  return (
    <div className="grid grid-cols-[auto,1fr] gap-x-4 gap-y-1 py-3 items-start">
      <div className="text-[10px] font-extrabold uppercase tracking-wider text-gray-400 dark:text-muted whitespace-nowrap">
        {label}
      </div>

      <div className="text-[13px] font-semibold text-gray-900 dark:text-white break-words leading-snug min-w-0">
        {value}
      </div>
    </div>
  );
});

const StatusPill = memo(function StatusPill({
  tone,
  children
}: {
  tone: 'success' | 'warning' | 'danger' | 'primary';
  children: React.ReactNode;
}) {

  const cls = {
    success: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
    warning: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
    danger: 'bg-red-500/10 text-red-600 dark:text-red-400',
    primary: 'bg-blue-500/10 text-blue-600 dark:text-blue-400'
  }[tone];

  return (
    <span
      className={`
      inline-flex
      items-center
      justify-center
      px-3 py-1.5
      rounded-full
      text-[10px]
      font-bold
      uppercase
      tracking-wider
      whitespace-nowrap
      ${cls}
    `}
    >
      {children}
    </span>
  );
});

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: '2-digit'
  });
}

function formatDuration(seconds: number) {
  const m = Math.floor(seconds / 60);
  const s = String(seconds % 60).padStart(2, '0');
  return `${m}:${s}`;
}

const MobileTableCard: React.FC<Props> = ({
  type,
  item,
  actions,
  actionsDisabled,
  index = 0
}) => {


  const header = useMemo(() => {

    if (type === 'videos') {
      const v = item as Video;

      return (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">

          {/* Left */}
          <div className="flex gap-3 min-w-0 flex-1">

            <div className="w-14 h-10 shrink-0 rounded-lg overflow-hidden border border-gray-200 dark:border-navy-700 bg-gray-100 dark:bg-navy-900">
              <img
                src={v.thumbnail}
                alt=""
                className="w-full h-full object-cover"
              />
            </div>

            <div className="min-w-0 flex-1">

              <div className="text-[14px] font-bold text-gray-900 dark:text-white leading-snug break-words line-clamp-2">
                {v.name}
              </div>

              <div className="text-[10px] font-mono text-gray-400 mt-1 truncate">
                ID: {v.id}
              </div>

            </div>

          </div>


          {/* Right */}

          <div className="flex items-center justify-between sm:flex-col sm:items-end gap-2 shrink-0">

            <StatusPill tone={v.status === 'completed' ? 'success' : 'primary'}>
              {v.status}
            </StatusPill>

            {actions?.length ? (
              <RowActionMenu
                disabled={actionsDisabled}
                actions={actions}
              />
            ) : null}

          </div>

        </div>
      );
    }

    if (type === 'payments') {

      const p = item as Payment;

      return (
        <div className="flex flex-col gap-3 sm:flex-row sm:justify-between">

          <div className="min-w-0 flex-1">

            <div className="text-[14px] font-bold break-words text-gray-900 dark:text-white line-clamp-2">
              {p.userEmail}
            </div>

            <div className="text-[10px] font-mono text-gray-400 truncate mt-1">
              TX: {p.id}
            </div>

          </div>


          <div className="flex items-center justify-between sm:flex-col sm:items-end gap-2 shrink-0">

            <StatusPill
              tone={
                p.status === 'paid'
                  ? 'success'
                  : p.status === 'failed'
                  ? 'danger'
                  : 'primary'
              }
            >
              {p.status}
            </StatusPill>

            {actions?.length ? (
              <RowActionMenu
                disabled={actionsDisabled}
                actions={actions}
              />
            ) : null}

          </div>

        </div>
      );

    }

    const u = item as User;

    return (
      <div className="flex flex-col gap-3 sm:flex-row sm:justify-between">

        <div className="flex gap-3 min-w-0 flex-1">

          <div className="w-10 h-10 shrink-0 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center">
            <UsersIcon size={18} />
          </div>

          <div className="min-w-0 flex-1">

            <div className="text-[14px] font-bold break-words text-gray-900 dark:text-white line-clamp-2">
              {u.email}
            </div>

            <div className="text-[10px] font-mono text-gray-400 truncate mt-1">
              ID: {u.id}
            </div>

          </div>

        </div>


        <div className="flex items-center justify-between sm:flex-col sm:items-end gap-2 shrink-0">

          <StatusPill tone={u.status === 'active' ? 'success' : 'danger'}>
            {u.status}
          </StatusPill>

          {actions?.length ? (
            <RowActionMenu
              disabled={actionsDisabled}
              actions={actions}
            />
          ) : null}

        </div>

      </div>
    );


  }, [item, type, actions, actionsDisabled]);
  const fields = useMemo(() => {

    if (type === 'videos') {

      const v = item as Video;

      return (
        <>
          <Field label="User" value={v.createdBy} />
          <Field label="Duration" value={formatDuration(v.durationSeconds)} />
          <Field label="Created" value={formatDate(v.createdAt)} />
        </>
      );

    }


    if (type === 'payments') {

      const p = item as Payment;

      return (
        <>
          <Field label="Amount" value={`€${p.amount.toFixed(2)}`} />
          <Field label="Date" value={formatDate(p.date)} />
        </>
      );

    }


    const u = item as User;

    return (
      <>
        <Field label="Videos" value={u.totalVideos} />
        <Field label="Joined" value={formatDate(u.createdAt)} />
      </>
    );

  }, [item, type]);


  return (

    <motion.div
      initial={cardMotion.initial}
      animate={cardMotion.animate}
      transition={{
        duration: 0.25,
        delay: Math.min(index * 0.04, 0.2)
      }}
      className="w-full"
    >


      <div
        className="
        w-full
        rounded-2xl
        border border-gray-200 dark:border-navy-700
        bg-white dark:bg-navy-800
        shadow-sm
        hover:shadow-md
        transition-all
        p-4
        space-y-4
      "
      >


        {header}


        <div className="divide-y divide-gray-100 dark:divide-navy-700">
          {fields}
        </div>


      </div>


    </motion.div>

  );
};


export default memo(MobileTableCard);


export const MobileTableCardSkeleton = memo(
function MobileTableCardSkeleton({ type }: { type: MobileTableCardType }) {

  return (

    <div className="w-full rounded-2xl border border-gray-200 dark:border-navy-700 bg-white dark:bg-navy-800 shadow-sm p-4 space-y-4">


      <div className="flex justify-between gap-3">

        <div className="flex gap-3 flex-1">

          <Skeleton
            className={
              type === 'videos'
                ? 'w-14 h-10 rounded-lg'
                : 'w-10 h-10 rounded-xl'
            }
          />

          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-3 w-1/2" />
          </div>

        </div>


        <div className="flex flex-col gap-2 items-end">
          <Skeleton className="h-5 w-16 rounded-full" />
          <Skeleton className="h-8 w-8 rounded-lg" />
        </div>

      </div>


      <div className="space-y-3">
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-2/3" />
      </div>


    </div>

  );

});
