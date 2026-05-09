import React, { useState } from 'react';
import { useAppContext } from '../AppContext';
import { usePermission } from '../hooks/usePermission';

function SectionDivider() {
  return <div className="h-px bg-border-subtle w-full my-6" />;
}

function formatSyncTime(isoString: string | null): string {
  if (!isoString) return 'Never';
  const d = new Date(isoString);
  const now = new Date();
  const isToday = d.toDateString() === now.toDateString();
  const timeStr = d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  return isToday ? `Today · ${timeStr}` : `${d.toLocaleDateString('en-US', { month: 'short', day: '2-digit' })} · ${timeStr}`;
}

export default function Settings() {
  const { currentUser, authUser, users, syncData, syncLoginData, updateUserName, isSyncing, isLoginSyncing, error, loginError, syncStatus, loginSyncStatus, lastSyncedAt, nextSyncAt, isLoggedIn } = useAppContext();
  const { permissionStatus, permissionError, grantPermission, denyPermission } = usePermission();
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(currentUser?.name || authUser?.name || '');

  // Update local input state if currentUser changes
  React.useEffect(() => {
    if (!isEditing) {
      setName(currentUser?.name || authUser?.name || '');
    }
  }, [currentUser, authUser, isEditing]);

  const handleEditToggle = () => {
    if (isEditing && name.trim() !== '' && name !== currentUser?.name) {
      updateUserName(name.trim());
    }
    setIsEditing(!isEditing);
  };

  // Sync status display values
  const syncStatusLabel = {
    idle: 'IDLE',
    syncing: 'SYNCING...',
    success: 'COMPLETE',
    failed: 'FAILED',
  }[syncStatus];

  const syncStatusColor = {
    idle: 'text-secondary',
    syncing: 'text-ghost animate-pulse',
    success: 'text-[#30D158]',
    failed: 'text-[#FF453A]',
  }[syncStatus];

  const permissionLabel = {
    granted: 'Active',
    denied: 'Revoked',
    unknown: 'Not set',
  }[permissionStatus];

  const permissionColor = {
    granted: 'text-[#30D158]',
    denied: 'text-[#FF9500]',
    unknown: 'text-ghost',
  }[permissionStatus];

  return (
    <div className="flex flex-col w-full min-h-full pb-10">
      <div className="sticky top-0 z-50 bg-base/90 backdrop-blur-md px-4 pt-6 pb-4 border-b border-border-subtle/50">
        <h1 className="font-heading text-[1.25rem] text-primary">Settings</h1>
      </div>

      <div className="px-4 flex flex-col gap-4">

        {/* Account Section */}
        <div>
          <div className="flex justify-between items-center h-8">
            {isEditing ? (
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                onBlur={handleEditToggle}
                onKeyDown={(e) => e.key === 'Enter' && handleEditToggle()}
                className="font-body text-[15px] text-inverse bg-white-full px-2 py-1 rounded-sm w-48 outline-none"
                autoFocus
              />
            ) : (
              <span className="font-body text-[15px] text-primary">{name}</span>
            )}
            <span
              className="font-body text-[13px] text-ghost cursor-pointer hover:text-white-full transition-colors text-right"
              onClick={handleEditToggle}
            >
              {isEditing ? 'Save' : 'Edit'}
            </span>
          </div>
          <div className="font-body text-[13px] text-secondary mt-0.5">{authUser?.email || "Not signed in"}</div>
          <div className="font-mono text-[11px] text-ghost tracking-[0.08em] mt-3">
            Last synced: {formatSyncTime(lastSyncedAt)}
          </div>
          <div className="mt-4 flex flex-col gap-3">
            <button
              onClick={syncLoginData}
              disabled={!isLoggedIn || isLoginSyncing}
              className="border border-border-strong rounded-sm px-3 py-2 font-body text-[13px] text-primary hover:bg-surface-3 transition-colors disabled:opacity-50"
            >
              {isLoginSyncing ? 'Syncing login data...' : 'Sync login data'}
            </button>
            {loginSyncStatus === 'success' && (
              <div className="bg-[#30D158]/10 border border-[#30D158]/20 rounded p-3">
                <p className="font-body text-[13px] text-[#30D158]">Login data synced successfully to Google Sheets.</p>
              </div>
            )}
            {loginError && (
              <div className="bg-[#FF453A]/10 border border-[#FF453A]/20 rounded p-3">
                <p className="font-body text-[13px] text-[#FF453A]">{loginError}</p>
              </div>
            )}
          </div>
        </div>

        <SectionDivider />

        {/* Sync Section */}
        <div className="flex flex-col gap-5">
          <div className="flex justify-between items-center">
            <span className="font-body text-[15px] text-primary">Manual sync</span>
            <button
              onClick={syncData}
              disabled={isSyncing}
              className="border border-border-strong rounded-sm px-3 py-1 font-body text-[13px] text-primary hover:bg-surface-3 transition-colors disabled:opacity-50"
            >
              {isSyncing ? "Syncing..." : "Sync now"}
            </button>
          </div>
          <div className="flex justify-between items-center">
            <span className="font-body text-[15px] text-primary">Auto-sync time</span>
            <span className="font-mono text-[13px] text-secondary">{nextSyncAt}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="font-body text-[15px] text-primary">Upload status</span>
            <span className={`font-mono text-[11px] tracking-[0.08em] ${syncStatusColor}`}>
              {syncStatusLabel}
            </span>
          </div>
          {syncStatus === 'success' && (
            <div className="bg-[#30D158]/10 border border-[#30D158]/20 rounded p-3 -mt-2">
              <p className="font-body text-[13px] text-[#30D158]">Sync complete — data uploaded successfully.</p>
            </div>
          )}
          {error && (
            <div className="bg-[#FF453A]/10 border border-[#FF453A]/20 rounded p-3 -mt-2">
              <p className="font-body text-[13px] text-[#FF453A]">{error}</p>
            </div>
          )}
        </div>

        <SectionDivider />

        {/* Data Section */}
        <div className="flex flex-col gap-5">
          <div className="flex justify-between items-center">
            <div>
              <span className="font-body text-[15px] text-primary">Device usage permission</span>
              {permissionStatus === 'denied' && (
                <div className="font-mono text-[11px] text-[#FF9500] mt-0.5">Tap to restore access</div>
              )}
            </div>
            {permissionStatus === 'granted' ? (
              <span className={`font-mono text-[11px] tracking-[0.08em] ${permissionColor}`}>
                {permissionLabel}
              </span>
            ) : (
              <button
                onClick={() => {
                  if (permissionStatus === 'denied') {
                    // Simulate re-granting from settings
                    grantPermission();
                  } else {
                    grantPermission();
                  }
                }}
                className="border border-border-strong rounded-sm px-3 py-1 font-body text-[13px] text-primary hover:bg-surface-3 transition-colors"
              >
                Grant
              </button>
            )}
          </div>
          {permissionError && (
            <div className="bg-[#FF453A]/10 border border-[#FF453A]/20 rounded p-3 -mt-2">
              <p className="font-body text-[13px] text-[#FF453A]">{permissionError}</p>
            </div>
          )}
          <div className="flex justify-between items-center">
            <span className="font-body text-[15px] text-primary">Screentime threshold</span>
            <span className="font-mono text-[13px] text-secondary">300 min / day</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="font-body text-[15px] text-primary">Top apps tracked</span>
            <span className="font-mono text-[13px] text-secondary">Top 5</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="font-body text-[15px] text-primary">Clear local cache</span>
            <button
              onClick={() => {
                localStorage.removeItem('pendingSync');
                localStorage.removeItem('lastSyncedAt');
              }}
              className="border border-border-strong rounded-sm px-3 py-1 font-body text-[13px] text-secondary hover:bg-surface-3 transition-colors"
            >
              Clear
            </button>
          </div>
        </div>

        <SectionDivider />

        {/* Circle Section */}
        <div>
          <div className="font-mono text-[11px] uppercase tracking-[0.08em] text-ghost mb-4">
            YOUR CIRCLE
          </div>
          <div className="flex flex-col gap-4">
            {users.length === 0 ? (
              <div className="font-body text-ghost text-sm text-center">No users in circle.</div>
            ) : (
              users.map((user) => {
                const isYou = user.id === currentUser?.id;
                const initial = user.name ? user.name.charAt(0).toUpperCase() : '?';

                return (
                  <div key={user.id} className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-full bg-surface-2 flex items-center justify-center ${!isYou ? "border border-white-full" : ""}`}>
                      <span className={`font-heading text-sm ${isYou ? "text-secondary" : "text-primary"}`}>{initial}</span>
                    </div>
                    <div>
                      <div className="font-body text-[15px] text-primary">
                        {user.name} {isYou && "(You)"}
                      </div>
                      <div className="font-mono text-[11px] tracking-[0.08em] text-ghost mt-0.5">Active</div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
