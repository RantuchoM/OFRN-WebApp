import React, { useEffect, useState } from "react";
import {
  fetchRemoteAppVersion,
  getLocalAppVersion,
  readAppVersionHistory,
  recordAppVersionSeen,
} from "../../utils/appVersionInfo";
import AppVersionModal from "./AppVersionModal";
import { IconInfo } from "./Icons";

export default function AppVersionSidebarControl() {
  const [isOpen, setIsOpen] = useState(false);
  const [current] = useState(() => getLocalAppVersion());
  const [history, setHistory] = useState(() => {
    if (typeof localStorage === "undefined") return [];
    return recordAppVersionSeen(getLocalAppVersion(), localStorage);
  });
  const [remote, setRemote] = useState(null);
  const [remoteLoading, setRemoteLoading] = useState(false);

  useEffect(() => {
    if (typeof localStorage === "undefined") return;
    setHistory(recordAppVersionSeen(current, localStorage));
  }, [current]);

  useEffect(() => {
    if (!isOpen) return undefined;
    let cancelled = false;
    setRemoteLoading(true);
    fetchRemoteAppVersion()
      .then((payload) => {
        if (!cancelled) setRemote(payload);
      })
      .finally(() => {
        if (!cancelled) setRemoteLoading(false);
      });
    setHistory(readAppVersionHistory(localStorage));
    return () => {
      cancelled = true;
    };
  }, [isOpen]);

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-100 bg-white text-slate-500 shadow-sm transition-all hover:bg-slate-50 hover:text-indigo-600 active:scale-95"
        title="Versión de la app"
        aria-label="Versión de la app"
      >
        <IconInfo size={16} />
      </button>

      <AppVersionModal
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        current={current}
        remote={remote}
        history={history}
        remoteLoading={remoteLoading}
      />
    </>
  );
}
