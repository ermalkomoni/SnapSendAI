/**
 * The app's single icon module. Every icon comes from lucide-react and goes
 * through {@link withDefaults}, so sizing, stroke weight and a11y defaults stay
 * consistent everywhere and swapping a glyph is a one-line change here.
 */
import {
  ArrowRight,
  Check,
  ChevronDown,
  Clock,
  CloudUpload,
  Copy,
  Download,
  Eye,
  EyeOff,
  File,
  FileArchive,
  FileAudio,
  FileCode,
  FileImage,
  FileSpreadsheet,
  FileText,
  FileVideo,
  Flame,
  KeyRound,
  LoaderCircle,
  Lock,
  MonitorSmartphone,
  Moon,
  Paperclip,
  Server,
  ShieldCheck,
  Sun,
  Trash2,
  Timer,
  Type,
  UserRoundX,
  X,
  Zap,
  type LucideIcon,
  type LucideProps,
} from "lucide-react";

function withDefaults(Icon: LucideIcon, displayName: string) {
  function AppIcon({ className = "h-4 w-4", strokeWidth = 2, ...props }: LucideProps) {
    // Decorative by default: every icon here sits next to visible text or inside a
    // control that carries its own aria-label.
    return <Icon className={className} strokeWidth={strokeWidth} aria-hidden="true" {...props} />;
  }
  AppIcon.displayName = displayName;
  return AppIcon;
}

export type IconComponent = ReturnType<typeof withDefaults>;

export const ArrowRightIcon = withDefaults(ArrowRight, "ArrowRightIcon");
export const BoltIcon = withDefaults(Zap, "BoltIcon");
export const CheckIcon = withDefaults(Check, "CheckIcon");
export const ChevronDownIcon = withDefaults(ChevronDown, "ChevronDownIcon");
export const ClockIcon = withDefaults(Clock, "ClockIcon");
export const CopyIcon = withDefaults(Copy, "CopyIcon");
export const DevicesIcon = withDefaults(MonitorSmartphone, "DevicesIcon");
export const DownloadIcon = withDefaults(Download, "DownloadIcon");
export const EyeIcon = withDefaults(Eye, "EyeIcon");
export const EyeOffIcon = withDefaults(EyeOff, "EyeOffIcon");
export const FileIcon = withDefaults(File, "FileIcon");
export const FlameIcon = withDefaults(Flame, "FlameIcon");
export const KeyIcon = withDefaults(KeyRound, "KeyIcon");
export const LoaderIcon = withDefaults(LoaderCircle, "LoaderIcon");
export const LockIcon = withDefaults(Lock, "LockIcon");
export const MoonIcon = withDefaults(Moon, "MoonIcon");
export const PaperclipIcon = withDefaults(Paperclip, "PaperclipIcon");
export const ServerIcon = withDefaults(Server, "ServerIcon");
export const ShieldIcon = withDefaults(ShieldCheck, "ShieldIcon");
export const SunIcon = withDefaults(Sun, "SunIcon");
export const TextIcon = withDefaults(Type, "TextIcon");
export const TimerIcon = withDefaults(Timer, "TimerIcon");
export const TrashIcon = withDefaults(Trash2, "TrashIcon");
export const UploadIcon = withDefaults(CloudUpload, "UploadIcon");
export const NoAccountIcon = withDefaults(UserRoundX, "NoAccountIcon");
export const XIcon = withDefaults(X, "XIcon");

const FileImageIcon = withDefaults(FileImage, "FileImageIcon");
const FileVideoIcon = withDefaults(FileVideo, "FileVideoIcon");
const FileAudioIcon = withDefaults(FileAudio, "FileAudioIcon");
const FileArchiveIcon = withDefaults(FileArchive, "FileArchiveIcon");
const FileSpreadsheetIcon = withDefaults(FileSpreadsheet, "FileSpreadsheetIcon");
const FileCodeIcon = withDefaults(FileCode, "FileCodeIcon");
const FileTextIcon = withDefaults(FileText, "FileTextIcon");

const ARCHIVE_PATTERN = /zip|tar|gzip|rar|7z|compressed/;
const SPREADSHEET_PATTERN = /spreadsheet|excel|csv/;
const CODE_PATTERN = /json|xml|javascript|typescript|x-sh|x-python|html|css/;
const DOCUMENT_PATTERN = /pdf|msword|wordprocessing|rtf|opendocument\.text/;

/** Renders a glyph matching a file's MIME type, falling back to a generic file. */
export function FileTypeIcon({ mime, ...props }: LucideProps & { mime: string }) {
  if (mime.startsWith("image/")) return <FileImageIcon {...props} />;
  if (mime.startsWith("video/")) return <FileVideoIcon {...props} />;
  if (mime.startsWith("audio/")) return <FileAudioIcon {...props} />;
  if (ARCHIVE_PATTERN.test(mime)) return <FileArchiveIcon {...props} />;
  if (SPREADSHEET_PATTERN.test(mime)) return <FileSpreadsheetIcon {...props} />;
  if (CODE_PATTERN.test(mime)) return <FileCodeIcon {...props} />;
  if (mime.startsWith("text/") || DOCUMENT_PATTERN.test(mime)) return <FileTextIcon {...props} />;
  return <FileIcon {...props} />;
}
