import { useLayout } from "./useLayout";
import { useRef, useState } from "react";
import {
  catalogue,
  keyOf,
  replaceSlot,
  categories,
  themes,
  type Link,
  type Notice,
} from "./quick";
import { useStored } from "./storage";

const paths = {
  Banking: "M4 17 18 3M7 3h11v11M4 21h16",
  Wealth: "M2 18 9 10l5 4 8-10M15 4h7v7",
  "Private Office": "M21 11a9 8 0 1 1-17 4L2 21l6-2M21 11a9 8 0 0 0-18 0",
  card: "M2 5h20v14H2zM2 10h20M5 15h4",
  time: "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM12 6v6l4 2",
  bell: "M4 17h16l-2-4V9a6 6 0 0 0-12 0v4zM10 20q2 3 4 0M12 1v2",
  profile:
    "M2 7h4m6 0h10M2 17h10m6 0h4M12 7a3 3 0 1 1-6 0 3 3 0 1 1 6 0ZM18 17a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z",
  lombard: "M12 2 3 6v6q0 6 9 10 9-4 9-10V6ZM8 12l3 3 5-6",
  paper: "M5 2h10l4 4v16H5zM9 10h6M9 14h6M9 18h4",
  add: "M12 5v14M5 12h14",
};
function Glyph({ name }: { name: keyof typeof paths }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24">
      <path d={paths[name]} />
    </svg>
  );
}
function glyph(item: Link) {
  if (item.view.includes("card")) return "card";
  if (item.view === "ahead" || item.view === "Upcoming") return "time";
  if (item.view === "documents") return "paper";
  if (item.view === "Lombard lending") return "lombard";
  return item.group;
}
function Switch({
  label,
  on,
  change,
}: {
  label: string;
  on: boolean;
  change: () => void;
}) {
  return (
    <button
      className="drawer-row"
      role="switch"
      aria-checked={on}
      onClick={change}
    >
      <span>{label}</span>
      <i />
    </button>
  );
}
type Props = {
  close: () => void;
  visit: (link: Link) => void;
  hidden: boolean;
  paused: boolean;
  pause: (v: boolean) => void;
  theme: number;
  choose: (n: number) => void;
  name: string;
  rename: (name: string) => void;
  notices: Notice[];
  read: string[];
  mark: (ids: string[]) => void;
  muted: string[];
  mute: (names: string[]) => void;
};
type Page =
  | "Quick access"
  | "Profile & preferences"
  | "Notifications"
  | "Edit shortcuts"
  | "Choose shortcut"
  | "Notification settings";
export function Drawer({
  close,
  visit,
  hidden,
  paused,
  pause,
  theme,
  choose,
  name,
  rename,
  notices,
  read,
  mark,
  muted,
  mute,
}: Props) {
  const [page, show] = useState<Page>("Quick access");
  const [slot, pick] = useState(0);
  const [{ groups, all, initial }] = useState(catalogue);
  const [saved, save] = useStored<string[]>("quick", initial);
  const keys = saved.map((k) =>
    all.some((item) => keyOf(item) === k) ? k : "",
  );
  const [quiet, setQuiet] = useStored("privateStart", false);
  const [draft, edit] = useState(name);
  const [origin, from] = useState<Page>("Notifications");
  const dialog = useRef<HTMLDialogElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const home = page === "Quick access",
    editing = page === "Edit shortcuts",
    unread = notices.filter((n) => !read.includes(n.id));
  useLayout(() => {
    const el = dialog.current!;
    el.autofocus = true;
    el.showModal();
    return () => el.close();
  }, []);
  useLayout(() => {
    panel.current?.scrollTo(0, 0);
    dialog.current?.focus({ preventScroll: true });
  }, [page]);
  function back() {
    if (home) close();
    else
      show(
        page === "Choose shortcut"
          ? "Edit shortcuts"
          : page === "Notification settings"
            ? origin
            : "Quick access",
      );
  }
  function settings() {
    from(page);
    show("Notification settings");
  }
  function assign(key: string) {
    save(replaceSlot(keys, slot, key));
    show("Edit shortcuts");
  }
  const profile = "Profile & preferences";
  return (
    <dialog
      className={"quick-drawer" + (paused ? " still" : "")}
      ref={dialog}
      aria-label="Quick access"
      onCancel={(e) => {
        e.preventDefault();
        back();
      }}
      onClick={(e) => {
        if (e.target === dialog.current) close();
      }}
    >
      <div className="drawer-panel" ref={panel}>
        <div className="line drawer-bar">
          {home ? (
            <button className="identity" onClick={() => show(profile)}>
              <span className="seal">AA</span>
              <span>
                Alexander Ashford<small>Private banking</small>
              </span>
            </button>
          ) : (
            <button onClick={back}>‹ &nbsp;Back</button>
          )}
          <button aria-label="Close drawer" onClick={close}>
            ×
          </button>
        </div>
        <div className="drawer-title">
          <h1>{page}</h1>
          {home && !hidden && (
            <button onClick={() => show("Edit shortcuts")}>Edit</button>
          )}
          {editing && (
            <button onClick={() => show("Quick access")}>Done</button>
          )}
          {page === "Notifications" && (
            <button onClick={settings}>Settings</button>
          )}
        </div>
        {hidden && page !== profile && page !== "Notification settings" ? (
          <p>Use the eye on Home to reveal your shortcuts and notifications.</p>
        ) : (
          <>
            {(home || editing) && (
              <>
                {editing && (
                  <small>
                    Choose a slot to replace or remove it. Select another saved
                    shortcut to swap their places.
                  </small>
                )}
                <div className="drawer-links">
                  {keys.map((key, i) => {
                    const item = all.find((a) => keyOf(a) === key);
                    if (!item && !editing) return null;
                    return (
                      <button
                        className="drawer-row"
                        key={i}
                        onClick={() => {
                          if (editing || !item) {
                            pick(i);
                            show("Choose shortcut");
                          } else visit(item);
                        }}
                      >
                        {editing ? (
                          <small>0{i + 1}</small>
                        ) : (
                          <Glyph name={item ? glyph(item) : "add"} />
                        )}
                        <span>{item?.title ?? "Add shortcut"}</span>
                        <b>{editing ? "＋" : "›"}</b>
                      </button>
                    );
                  })}
                </div>
                {home && !keys.some(Boolean) && (
                  <button
                    className="link"
                    onClick={() => show("Edit shortcuts")}
                  >
                    Add shortcuts
                  </button>
                )}
              </>
            )}
            {page === "Choose shortcut" && (
              <>
                {keys[slot] && (
                  <button className="link" onClick={() => assign("")}>
                    Remove shortcut
                  </button>
                )}
                {Object.entries(groups).map(
                  ([title, list]) =>
                    list.length > 0 && (
                      <div key={title}>
                        <h2>{title}</h2>
                        {list.map((item) => {
                          const k = keyOf(item),
                            n = keys.indexOf(k);
                          return (
                            <button
                              key={k}
                              className="drawer-row"
                              onClick={() => assign(k)}
                            >
                              <span>
                                {item.title}
                                {item.ending && <small>•• {item.ending}</small>}
                              </span>
                              {n >= 0 ? (
                                <small>
                                  {n === slot ? "Selected" : "Swap " + (n + 1)}
                                </small>
                              ) : (
                                <b>＋</b>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    ),
                )}
              </>
            )}
            {page === profile && (
              <>
                <small>Alexander Ashford · Personal profile</small>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    rename(draft.trim());
                    edit(draft.trim());
                  }}
                >
                  <label>
                    Greeting name
                    <input
                      value={draft}
                      maxLength={18}
                      onChange={(e) => edit(e.target.value)}
                    />
                  </label>
                  <button disabled={!draft.trim() || draft.trim() === name}>
                    Save
                  </button>
                </form>
                <h2>Opening theme</h2>
                <div className="options">
                  {themes.map((t, i) => (
                    <button
                      key={t}
                      aria-pressed={theme === i}
                      onClick={() => choose(i)}
                    >
                      {t}
                    </button>
                  ))}
                </div>
                <Switch
                  label="Play motion"
                  on={!paused}
                  change={() => pause(!paused)}
                />
                <Switch
                  label="Hide balances on entry"
                  on={quiet}
                  change={() => setQuiet(!quiet)}
                />
                <button className="drawer-row" onClick={settings}>
                  Notification settings<b>›</b>
                </button>
                <small>Preferences stay on this device.</small>
              </>
            )}
            {page === "Notifications" && (
              <>
                <div className="line">
                  <small>
                    {unread.length
                      ? unread.length + " unread"
                      : "All caught up"}
                  </small>
                  {!!unread.length && (
                    <button
                      onClick={() =>
                        mark([
                          ...new Set([...read, ...notices.map((n) => n.id)]),
                        ])
                      }
                    >
                      Mark all as read
                    </button>
                  )}
                </div>
                {notices.map((n) => (
                  <button
                    key={n.id}
                    className="drawer-row"
                    onClick={() => {
                      mark([...new Set([...read, n.id])]);
                      visit(n.target);
                    }}
                  >
                    <span>
                      {n.title}
                      <small>{n.note}</small>
                    </span>
                    {!read.includes(n.id) && (
                      <i className="unread-dot" aria-label="Unread" />
                    )}
                    <b>›</b>
                  </button>
                ))}
                {!notices.length && (
                  <p>
                    In-app notifications are off. Choose a category in Settings
                    to see updates here.
                  </p>
                )}
              </>
            )}
            {page === "Notification settings" && (
              <>
                <p>Choose which updates appear in your inbox on this device.</p>
                {categories.map((c) => (
                  <Switch
                    key={c}
                    label={c}
                    on={!muted.includes(c)}
                    change={() =>
                      mute(
                        muted.includes(c)
                          ? muted.filter((v) => v !== c)
                          : [...muted, c],
                      )
                    }
                  />
                ))}
                <small>Demo only · No push notifications or emails.</small>
              </>
            )}
          </>
        )}
        {home && (
          <div className="drawer-bottom">
            <button
              className="drawer-row"
              onClick={() => show("Notifications")}
            >
              <Glyph name="bell" />
              <span>Notifications</span>
              {!!unread.length && !hidden && <small>{unread.length} new</small>}
              <b>›</b>
            </button>
            <button className="drawer-row" onClick={() => show(profile)}>
              <Glyph name="profile" />
              <span>{profile}</span>
              <b>›</b>
            </button>
          </div>
        )}
      </div>
    </dialog>
  );
}
