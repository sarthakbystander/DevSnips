import * as Dialog from "@radix-ui/react-dialog";
import * as Menu from "@radix-ui/react-dropdown-menu";
import { ChevronRight, File, FileArchive, FileCode2, FileSpreadsheet, FileText, Folder, MoreHorizontal, X } from "lucide-react";
import { useRef, type ReactNode, type RefObject } from "react";
import { extension, folders, people } from "./library";

export function Avatar({ owner }: { owner: number }) {
  const { name, logo } = people[owner];
  const label = `${name} (${logo.title})`;
  return (
    <span className="avatar" data-brand={logo.slug} title={label} role="img" aria-label={label}>
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d={logo.path} />
      </svg>
    </span>
  );
}

export function FileMark({ name }: { name: string }) {
  const ext = extension(name);
  const Icon = ({ pdf: FileText, docx: FileText, xlsx: FileSpreadsheet, zip: FileArchive, svg: FileCode2, pptx: FileText })[ext] ?? File;
  return <span className="file-mark" data-extension={ext}><Icon size={16} aria-hidden="true" /></span>;
}

export function FolderMenu({ parent = "", pick }: { parent?: string; pick: (id: string) => void }) {
  return folders.filter((folder) => folder.parent === parent).map((folder) => {
    const nested = folders.some((child) => child.parent === folder.id);
    if (!nested) return <Menu.Item className="menu-item" key={folder.id} onSelect={() => pick(folder.id)}><Folder size={15} />{folder.name}</Menu.Item>;
    return <Menu.Sub key={folder.id}>
      <Menu.SubTrigger className="menu-item"><Folder size={15} />{folder.name}<ChevronRight className="end" size={14} /></Menu.SubTrigger>
      <Menu.Portal><Menu.SubContent className="menu" sideOffset={6} collisionPadding={12}>
        <Menu.Item className="menu-item" onSelect={() => pick(folder.id)}>Choose {folder.name}</Menu.Item>
        <Menu.Separator className="menu-divider" />
        <FolderMenu parent={folder.id} pick={pick} />
      </Menu.SubContent></Menu.Portal>
    </Menu.Sub>;
  });
}

export function Actions({ label, children }: { label: string; children: ReactNode }) {
  return <Menu.Root>
    <Menu.Trigger className="icon-button more" aria-label={label}><MoreHorizontal size={18} /></Menu.Trigger>
    <Menu.Portal><Menu.Content className="menu" align="end" sideOffset={6} collisionPadding={12}>{children}</Menu.Content></Menu.Portal>
  </Menu.Root>;
}

export function Modal({ open, onClose, title, description, children, initialFocus }: {
  open: boolean; onClose: () => void; title: string; description: string; children: ReactNode;
  initialFocus?: RefObject<HTMLElement>;
}) {
  const returnFocus = useRef<HTMLElement | null>(null);
  return <Dialog.Root open={open} onOpenChange={(next) => { if (!next) onClose(); }}>
    <Dialog.Portal>
      <Dialog.Overlay className="overlay" />
      <Dialog.Content className="dialog" onOpenAutoFocus={(event) => {
        returnFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
        if (initialFocus?.current) {
          event.preventDefault();
          initialFocus.current.focus();
        }
      }} onCloseAutoFocus={(event) => {
        const target = returnFocus.current;
        if (target && target.getClientRects().length) {
          event.preventDefault();
          target.focus();
        }
      }}>
        <div className="dialog-heading"><Dialog.Title>{title}</Dialog.Title><Dialog.Close className="icon-button" aria-label="Close"><X size={19} /></Dialog.Close></div>
        <Dialog.Description>{description}</Dialog.Description>
        {children}
      </Dialog.Content>
    </Dialog.Portal>
  </Dialog.Root>;
}
