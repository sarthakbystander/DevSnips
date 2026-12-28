import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import * as Menu from "@radix-ui/react-dropdown-menu";
import { ArrowDown, ArrowUp, ChevronRight, Clock3, FileText, Folder, FolderOpen, FolderTree, HardDrive, LayoutGrid, List, Menu as MenuIcon, Moon, PanelLeftClose, PanelLeftOpen, PanelRight, Search, Share2, Sun, Trash2, Upload, X } from "lucide-react";
import { Actions, Avatar, FileMark, FolderMenu, Modal } from "./Controls";
import { breadcrumbs, date, extension, folders, people, readDocuments, size, type Document } from "./library";

const views = [
  { id: "library", label: "All files", icon: FolderOpen },
  { id: "recent", label: "Recent", icon: Clock3 },
  { id: "shared", label: "Shared", icon: Share2 },
  { id: "trash", label: "Trash", icon: Trash2 },
] as const;
type View = typeof views[number]["id"];
type Location = { view: View; folder: string; query: string; layout: "list" | "grid"; sort: "date" | "name" | "size" };

function readLocation(): Location {
  const params = new URLSearchParams(window.location.hash.slice(1));
  const sort = params.get("sort");
  const folder = folders.find((item) => item.id === params.get("folder"))?.id ?? "";
  return {
    view: views.find((view) => view.id === params.get("view"))?.id ?? "library",
    folder, query: params.get("q") ?? "",
    layout: params.get("layout") === "grid" ? "grid" : "list",
    sort: sort === "name" || sort === "size" ? sort : "date",
  };
}

function readPreference(key: string) {
  try { return localStorage.getItem(key); }
  catch { return null; }
}

function App() {
  const [location, setLocation] = useState(readLocation);
  const [theme, setTheme] = useState<"dark" | "light">(() => readPreference("northwind-theme") === "light" ? "light" : "dark");
  const [sidebarOpen, setSidebarOpen] = useState(() => readPreference("northwind-sidebar") !== "closed");
  const [documents, setDocuments] = useState(readDocuments);
  const [selected, setSelected] = useState<string[]>([]);
  const [inspected, setInspected] = useState<string | null>(null);
  const [dialog, setDialog] = useState<"import" | "search" | "navigation" | null>(null);
  const [notice, setNotice] = useState<{ text: string; undo?: () => void } | null>(null);
  const [storageError, setStorageError] = useState(false);
  const [dragOver, setDragOver] = useState<string | null>(null);
  const main = useRef<HTMLElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const inspectorClose = useRef<HTMLButtonElement>(null);
  const inspectorTrigger = useRef<HTMLElement | null>(null);
  const reduce = useReducedMotion();
  const { view, folder, query, layout, sort } = location;
  const trail = breadcrumbs(folder);
  const heading = view === "library" ? (trail.at(-1)?.name ?? "Library") : views.find((item) => item.id === view)!.label;
  const visibleFolders = view === "library" && !query.trim() ? folders.filter((item) => item.parent === folder) : [];
  const matching = documents.filter((doc) => {
    if (view === "trash") return doc.trashed && doc.name.toLowerCase().includes(query.trim().toLowerCase());
    if (doc.trashed) return false;
    if (view === "shared" && !doc.shared) return false;
    if (query.trim()) return doc.name.toLowerCase().includes(query.trim().toLowerCase());
    return view !== "library" || doc.folder === folder;
  }).sort((a, b) => sort === "name" ? a.name.localeCompare(b.name) : sort === "size" ? b.bytes - a.bytes : b.updated.localeCompare(a.updated));
  const detail = matching.find((item) => item.id === inspected);
  const visibleSelection = matching.filter((item) => selected.includes(item.id)).map((item) => item.id);
  const detailId = detail?.id;

  useLayoutEffect(() => { main.current?.scrollTo(0, 0); }, [folder, view, query]);
  useEffect(() => {
    if (detailId) inspectorClose.current?.focus({ preventScroll: true });
  }, [detailId]);
  useLayoutEffect(() => { document.documentElement.dataset.theme = theme; }, [theme]);
  useEffect(() => {
    try {
      localStorage.setItem("northwind-theme", theme);
      localStorage.setItem("northwind-sidebar", sidebarOpen ? "open" : "closed");
    } catch {
      // Preferences still work for the current session.
    }
  }, [theme, sidebarOpen]);
  useEffect(() => {
    const sync = () => { setLocation(readLocation()); setSelected([]); setInspected(null); };
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);
  useEffect(() => {
    try { localStorage.setItem("northwind-studio-v1", JSON.stringify(documents)); }
    catch { setStorageError(true); }
  }, [documents]);
  useEffect(() => {
    const shortcut = (event: KeyboardEvent) => {
      if (event.key === "Escape" && detailId && !event.defaultPrevented && !dialog && !document.querySelector('[role="menu"]')) closeInspector();
      if (!dialog && (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setDialog("search");
      }
    };
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, [dialog, detailId]);

  function inspectFile(id: string, trigger: HTMLElement | null) {
    inspectorTrigger.current = trigger;
    setInspected(id);
  }

  function closeInspector() {
    setInspected(null);
    const trigger = inspectorTrigger.current;
    (trigger?.isConnected ? trigger : main.current)?.focus({ preventScroll: true });
    inspectorTrigger.current = null;
  }

  function navigate(update: Partial<Location>, replace = false) {
    const next = { ...location, ...update };
    const hash = new URLSearchParams({
      view: next.view, ...(next.folder && { folder: next.folder }), ...(next.query && { q: next.query }),
      ...(next.layout === "grid" && { layout: next.layout }), ...(next.sort !== "date" && { sort: next.sort }),
    }).toString();
    window.history[replace ? "replaceState" : "pushState"](null, "", `#${hash}`);
    setLocation(next);
  }
  function openFolder(id: string) {
    navigate({ view: "library", folder: id, query: "" });
    setSelected([]);
    setInspected(null);
    setDialog(null);
  }
  function openView(id: View) {
    navigate({ view: id, folder: "", query: "" });
    setSelected([]);
    setInspected(null);
    setDialog(null);
  }
  function move(ids: string[], destination: string) {
    const previous = new Map(documents.filter((doc) => ids.includes(doc.id)).map((doc) => [doc.id, doc.folder]));
    setDocuments((items) => items.map((doc) => previous.has(doc.id) ? { ...doc, folder: destination } : doc));
    setSelected([]);
    const target = folders.find((item) => item.id === destination)?.name ?? "Library";
    setNotice({ text: `Moved ${ids.length === 1 ? "1 file" : `${ids.length} files`} to ${target}.`, undo: () => {
      setDocuments((items) => items.map((doc) => previous.has(doc.id) ? { ...doc, folder: previous.get(doc.id)! } : doc));
    } });
  }
  function trash(ids: string[], trashed: boolean) {
    setDocuments((items) => items.map((doc) => ids.includes(doc.id) ? { ...doc, trashed } : doc));
    setSelected([]);
    if (inspected && ids.includes(inspected)) setInspected(null);
    setNotice({ text: trashed ? "Moved to Trash." : "Restored to the library.", undo: () => {
      setDocuments((items) => items.map((doc) => ids.includes(doc.id) ? { ...doc, trashed: !trashed } : doc));
    } });
  }
  function importFiles(files: FileList | null) {
    if (!files?.length) return;
    const incoming = Array.from(files, (file) => ({
      id: globalThis.crypto.randomUUID(), name: file.name, bytes: file.size,
      owner: 0, updated: new Date().toISOString().slice(0, 10), folder: view === "library" ? folder : "",
    }));
    setDocuments((items) => [...incoming, ...items]);
    setDialog(null);
    if (view !== "library") openFolder("");
    else if (query) navigate({ query: "" });
    setNotice({ text: `Added ${incoming.length === 1 ? "1 file record" : `${incoming.length} file records`}.` });
  }
  function toggle(id: string) {
    setSelected((items) => items.includes(id) ? items.filter((item) => item !== id) : [...items, id]);
  }
  function folderDrop(event: React.DragEvent, destination: string) {
    event.preventDefault();
    setDragOver(null);
    const id = event.dataTransfer.getData("application/x-northwind-file");
    if (documents.some((doc) => doc.id === id && !doc.trashed)) move([id], destination);
  }
  const navigation = <>
    <nav className="nav-group" aria-label="Workspace views">
      {views.map(({ id, label, icon: Icon }) => <button key={id} className="nav-button" aria-current={view === id && !folder ? "page" : undefined} onClick={() => openView(id)}><Icon size={17} />{label}</button>)}
    </nav>
    <nav className="nav-group folders-nav" aria-label="Project folders">
      <p className="group-label">Project folders</p>
      {folders.filter((item) => !item.parent).map((item) => <button key={item.id} className="nav-button" aria-current={view === "library" && trail[0]?.id === item.id ? "location" : undefined} onClick={() => openFolder(item.id)}><Folder size={17} />{item.name}</button>)}
      <Menu.Root><Menu.Trigger className="nav-button"><FolderTree size={17} />Browse folders<ChevronRight size={14} className="end" /></Menu.Trigger>
        <Menu.Portal><Menu.Content className="menu" align="start" sideOffset={6} collisionPadding={12}><FolderMenu pick={openFolder} /></Menu.Content></Menu.Portal>
      </Menu.Root>
    </nav>
  </>;

  return <div className="workspace">
    <a className="skip" href="#main" onClick={(event) => { event.preventDefault(); document.getElementById("main")?.focus(); }}>Skip to files</a>
    <header className="topbar">
      <div className="identity">
        <button className="icon-button mobile-nav" aria-label="Open workspace navigation" onClick={() => setDialog("navigation")}><MenuIcon size={21} /></button>
        <button className="icon-button desktop-nav" aria-label={sidebarOpen ? "Hide sidebar" : "Show sidebar"} aria-expanded={sidebarOpen} aria-controls="workspace-sidebar" onClick={() => setSidebarOpen(!sidebarOpen)}>{sidebarOpen ? <PanelLeftClose size={19} /> : <PanelLeftOpen size={19} />}</button>
        <div className="brand-mark" aria-hidden="true"><span /><span /><span /></div>
        <span>Northwind Studio</span>
      </div>
      <button className="search-trigger" aria-label="Search files" onClick={() => setDialog("search")}><Search size={17} /><span>{query || "Search files"}</span><kbd>{/Mac|iPhone|iPad/.test(navigator.platform) ? "⌘ K" : "Ctrl K"}</kbd></button>
      <div className="top-actions">
        <div className="avatar-stack" aria-label="Workspace members">{people.map((person, index) => <Avatar key={person.name} owner={index} />)}</div>
        <button className="icon-button theme-toggle" aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"} onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>{theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}</button>
        <button className="button primary" onClick={() => setDialog("import")}><Upload size={17} /> Import</button>
      </div>
    </header>
    <div className="workspace-body">
      <aside className="sidebar" id="workspace-sidebar" hidden={!sidebarOpen}>
        {navigation}
        <div className="sidebar-footer"><HardDrive size={17} /><div>Local workspace<small>File records on this device</small></div></div>
      </aside>
      <main ref={main} id="main" tabIndex={-1} className="main">
        <div className="page-title">
          <div>
            {trail.length > 0 && <nav className="breadcrumbs" aria-label="Breadcrumb">
              <button onClick={() => openFolder("")}>Library</button>
              {trail.slice(0, -1).map((item) => <span key={item.id}><ChevronRight size={14} /><button onClick={() => openFolder(item.id)}>{item.name}</button></span>)}
              <ChevronRight size={14} />
            </nav>}
            <h1>{query ? `Results for “${query}”` : heading}</h1>
          </div>
          <button className="button secondary" aria-pressed={Boolean(detail)} onClick={(event) => {
            if (detail) closeInspector();
            else if (matching.length) inspectFile(visibleSelection[0] ?? matching[0].id, event.currentTarget);
          }} disabled={!detail && !matching.length}><PanelRight size={17} /><span>Details</span></button>
        </div>
        {storageError && <p className="storage-warning" role="status">Browser storage is unavailable. Changes will last for this tab only.</p>}
        {!!visibleFolders.length && <section className="folder-section" aria-labelledby="folder-title">
          <div className="section-title"><h2 id="folder-title">Folders</h2><span>{visibleFolders.length}</span></div>
          <div className="folder-grid">{visibleFolders.map((item) => {
            const contents = documents.filter((doc) => !doc.trashed && doc.folder === item.id);
            const children = folders.filter((child) => child.parent === item.id);
            const count = contents.length + children.length;
            const owners = [...new Set(contents.map((doc) => doc.owner))].slice(0, 3);
            return <article key={item.id} className="folder-card" data-tone={item.tone} data-drop={dragOver === item.id || undefined}
              onDragOver={(event) => { if (event.dataTransfer.types.includes("application/x-northwind-file")) { event.preventDefault(); setDragOver(item.id); } }}
              onDragLeave={(event) => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDragOver(null); }}
              onDrop={(event) => folderDrop(event, item.id)}>
              <span className="folder-art" data-empty={!count || undefined} aria-hidden="true"><i /><i /><i />{owners.length > 0 && <span className="folder-owners">{owners.map((owner) => <Avatar key={owner} owner={owner} />)}</span>}</span>
              <button className="folder-caption" onClick={() => openFolder(item.id)}><span><strong>{item.name}</strong><small>{count} {count === 1 ? "item" : "items"}</small></span><ChevronRight size={17} /></button>
            </article>;
          })}</div>
        </section>}
        <section aria-labelledby="files-title">
          <div className="file-toolbar">
            <div className="section-title"><h2 id="files-title">Files</h2><span>{matching.length}</span></div>
            <div className="tools">
              {query && <button className="button secondary" onClick={() => navigate({ query: "" })}><X size={15} /> Clear search</button>}
              {visibleSelection.length > 0 && <Menu.Root>
                <Menu.Trigger className="button secondary">{visibleSelection.length} selected</Menu.Trigger>
                <Menu.Portal><Menu.Content className="menu" align="end" sideOffset={6}>
                  <Menu.Item className="menu-item" onSelect={() => trash(visibleSelection, view !== "trash")}>{view === "trash" ? "Restore selected" : "Move to Trash"}</Menu.Item>
                  {view !== "trash" && <Menu.Sub><Menu.SubTrigger className="menu-item">Move to folder<ChevronRight size={14} className="end" /></Menu.SubTrigger>
                    <Menu.Portal><Menu.SubContent className="menu" sideOffset={6}><Menu.Item className="menu-item" onSelect={() => move(visibleSelection, "")}>Library</Menu.Item><FolderMenu pick={(id) => move(visibleSelection, id)} /></Menu.SubContent></Menu.Portal>
                  </Menu.Sub>}
                </Menu.Content></Menu.Portal>
              </Menu.Root>}
              <label className="sort">{sort === "name" ? <ArrowUp size={15} /> : <ArrowDown size={15} />}<select aria-label="Sort files" value={sort} onChange={(event) => navigate({ sort: event.currentTarget.value as Location["sort"] })}><option value="date">Last updated</option><option value="name">Name</option><option value="size">Size</option></select></label>
              <div className="segment" aria-label="File layout" role="group">
                <button className="icon-button" aria-label="List view" aria-pressed={layout === "list"} onClick={() => navigate({ layout: "list" })}><List size={17} /></button>
                <button className="icon-button" aria-label="Grid view" aria-pressed={layout === "grid"} onClick={() => navigate({ layout: "grid" })}><LayoutGrid size={16} /></button>
              </div>
            </div>
          </div>
          {matching.length === 0 ? <div className="empty"><FileText size={25} /><h3>{query ? "No matching files" : "No files here yet"}</h3><p>{query ? `Try a different name for “${query}”.` : view === "trash" ? "Trashed files will appear here." : view === "shared" ? "Mark a file as shared from its actions menu." : "Import file records into this workspace."}</p>
            {view === "library" && !query && <button className="button secondary" onClick={() => setDialog("import")}>Import files</button>}
          </div> : <div className={layout === "list" ? "table-wrap" : "grid-wrap"}>
            <table className={layout === "grid" ? "file-grid" : "file-table"} aria-label="Files">
              <thead><tr><th scope="col"><input type="checkbox" ref={(box) => { if (box) box.indeterminate = visibleSelection.length > 0 && visibleSelection.length < matching.length; }} checked={visibleSelection.length === matching.length} aria-label="Select all visible files" onChange={() => setSelected(visibleSelection.length === matching.length ? [] : matching.map((item) => item.id))} /></th><th scope="col">Name</th><th scope="col" className="owner-col">Added by</th><th scope="col" className="date-col">Updated</th><th scope="col" className="size-col">Size</th><th scope="col"><span className="sr-only">Actions</span></th></tr></thead>
              <tbody>{matching.map((doc) => <tr key={doc.id} data-selected={selected.includes(doc.id) || undefined} data-inspected={inspected === doc.id || undefined}>
                <td><input type="checkbox" checked={selected.includes(doc.id)} onChange={() => toggle(doc.id)} aria-label={`Select ${doc.name}`} /></td>
                <td><button className="file-name" onClick={(event) => inspectFile(doc.id, event.currentTarget)} draggable={!doc.trashed} onDragEnd={() => setDragOver(null)} onDragStart={(event) => { event.dataTransfer.setData("application/x-northwind-file", doc.id); event.dataTransfer.effectAllowed = "move"; }}><FileMark name={doc.name} /><span>{doc.name}</span></button></td>
                <td className="owner-col"><span className="owner"><Avatar owner={doc.owner} />{people[doc.owner].name}</span></td>
                <td className="date-col"><time dateTime={doc.updated}>{date(doc.updated)}</time></td>
                <td className="size-col">{size(doc.bytes)}</td>
                <td><Actions label={`Actions for ${doc.name}`}>
                  <Menu.Item className="menu-item" onSelect={() => inspectFile(doc.id, null)}>View details</Menu.Item>
                  {!doc.trashed && <>
                    <Menu.Sub><Menu.SubTrigger className="menu-item">Move to folder<ChevronRight size={14} className="end" /></Menu.SubTrigger>
                      <Menu.Portal><Menu.SubContent className="menu" sideOffset={6} collisionPadding={12}><Menu.Item className="menu-item" onSelect={() => move([doc.id], "")}>Library</Menu.Item><FolderMenu pick={(id) => move([doc.id], id)} /></Menu.SubContent></Menu.Portal>
                    </Menu.Sub>
                    <Menu.Item className="menu-item" onSelect={() => {
                      setDocuments((items) => items.map((item) => item.id === doc.id ? { ...item, shared: !item.shared } : item));
                      setNotice({ text: doc.shared ? "Shared marker removed." : "Marked as shared in this workspace." });
                    }}>{doc.shared ? "Remove shared marker" : "Mark as shared"}</Menu.Item>
                  </>}
                  <Menu.Separator className="menu-divider" />
                  <Menu.Item className="menu-item" onSelect={() => trash([doc.id], !doc.trashed)}>{doc.trashed ? "Restore file" : "Move to Trash"}</Menu.Item>
                </Actions></td>
              </tr>)}</tbody>
            </table>
          </div>}
        </section>
      </main>
      <AnimatePresence initial={false}>
        {detail && <motion.aside className="inspector" aria-label="File details" initial={{ opacity: reduce ? 1 : 0, x: reduce ? 0 : 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} transition={{ duration: reduce ? 0 : 0.18 }}>
          <div className="inspector-heading"><h2>File details</h2><button ref={inspectorClose} className="icon-button" aria-label="Close details" onClick={closeInspector}><X size={18} /></button></div>
          <div className="file-preview"><FileMark name={detail.name} /><span>{extension(detail.name).toUpperCase()}</span></div>
          <h3>{detail.name}</h3>
          <dl><dt>Location</dt><dd>{breadcrumbs(detail.folder).at(-1)?.name ?? "Library"}</dd><dt>Added by</dt><dd>{people[detail.owner].name}</dd><dt>Updated</dt><dd>{date(detail.updated)}</dd><dt>Size</dt><dd>{size(detail.bytes)}</dd><dt>Status</dt><dd>{detail.trashed ? "In Trash" : detail.shared ? "Marked shared" : "Private"}</dd></dl>
          {!detail.trashed && <button className="button secondary" onClick={() => openFolder(detail.folder)}><FolderOpen size={16} /> Open containing folder</button>}
        </motion.aside>}
      </AnimatePresence>
    </div>
    <div className="notice-region" aria-live="polite"><AnimatePresence initial={false}>{notice && <motion.div className="notice" initial={{ opacity: 0, y: reduce ? 0 : 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: reduce ? 0 : 0.18 }}><span>{notice.text}</span>{notice.undo && <button className="button secondary" onClick={() => { notice.undo?.(); setNotice({ text: "Change undone." }); }}>Undo</button>}<button className="icon-button" aria-label="Dismiss notification" onClick={() => setNotice(null)}><X size={16} /></button></motion.div>}</AnimatePresence></div>
    <Modal open={dialog === "navigation"} onClose={() => setDialog(null)} title="Workspace" description="Browse views and project folders.">{navigation}</Modal>
    <Modal open={dialog === "search"} onClose={() => setDialog(null)} title="Search files" description="Find a file by name across your library." initialFocus={search}>
      <form className="dialog-form" onSubmit={(event) => { event.preventDefault(); navigate({ view: "library", folder: "", query: search.current?.value.trim() ?? "" }); setSelected([]); setInspected(null); setDialog(null); }}>
        <input ref={search} aria-label="File name" type="search" defaultValue={query} placeholder="Search by file name" />
        <button className="button primary" type="submit">Search</button>
      </form>
    </Modal>
    <Modal open={dialog === "import"} onClose={() => setDialog(null)} title="Import file records" description="Names and sizes are saved on this device. File contents stay on your device.">
      <button className="dropzone" type="button" onClick={() => fileInput.current?.click()} onDragOver={(event) => event.preventDefault()} onDrop={(event) => { event.preventDefault(); importFiles(event.dataTransfer.files); }}><Upload size={23} /><strong>Choose files</strong><span>or drop here</span></button>
      <input ref={fileInput} type="file" hidden multiple onChange={(event) => importFiles(event.currentTarget.files)} />
    </Modal>
  </div>;
}

export default App;
