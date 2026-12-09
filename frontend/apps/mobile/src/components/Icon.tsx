import type { Icon as PhosphorIcon } from 'phosphor-react-native';
import { Platform, type ColorValue } from 'react-native';
import { ArrowClockwiseIcon } from 'phosphor-react-native/src/icons/ArrowClockwise';
import { ArrowDownRightIcon } from 'phosphor-react-native/src/icons/ArrowDownRight';
import { ArrowLeftIcon } from 'phosphor-react-native/src/icons/ArrowLeft';
import { ArrowRightIcon } from 'phosphor-react-native/src/icons/ArrowRight';
import { ArrowUpIcon } from 'phosphor-react-native/src/icons/ArrowUp';
import { ArrowUpRightIcon } from 'phosphor-react-native/src/icons/ArrowUpRight';
import { ArrowsDownUpIcon } from 'phosphor-react-native/src/icons/ArrowsDownUp';
import { ArrowsLeftRightIcon } from 'phosphor-react-native/src/icons/ArrowsLeftRight';
import { BackspaceIcon } from 'phosphor-react-native/src/icons/Backspace';
import { BankIcon } from 'phosphor-react-native/src/icons/Bank';
import { BellIcon } from 'phosphor-react-native/src/icons/Bell';
import { BusIcon } from 'phosphor-react-native/src/icons/Bus';
import { CalendarBlankIcon } from 'phosphor-react-native/src/icons/CalendarBlank';
import { CarIcon } from 'phosphor-react-native/src/icons/Car';
import { CaretLeftIcon } from 'phosphor-react-native/src/icons/CaretLeft';
import { CaretRightIcon } from 'phosphor-react-native/src/icons/CaretRight';
import { ChartBarIcon } from 'phosphor-react-native/src/icons/ChartBar';
import { ChartPieSliceIcon } from 'phosphor-react-native/src/icons/ChartPieSlice';
import { ChatCircleDotsIcon } from 'phosphor-react-native/src/icons/ChatCircleDots';
import { CheckIcon } from 'phosphor-react-native/src/icons/Check';
import { CheckCircleIcon } from 'phosphor-react-native/src/icons/CheckCircle';
import { ClockIcon } from 'phosphor-react-native/src/icons/Clock';
import { CoffeeIcon } from 'phosphor-react-native/src/icons/Coffee';
import { CpuIcon } from 'phosphor-react-native/src/icons/Cpu';
import { CreditCardIcon } from 'phosphor-react-native/src/icons/CreditCard';
import { DotsThreeCircleIcon } from 'phosphor-react-native/src/icons/DotsThreeCircle';
import { DownloadSimpleIcon } from 'phosphor-react-native/src/icons/DownloadSimple';
import { EnvelopeSimpleIcon } from 'phosphor-react-native/src/icons/EnvelopeSimple';
import { ExportIcon } from 'phosphor-react-native/src/icons/Export';
import { EyeIcon } from 'phosphor-react-native/src/icons/Eye';
import { EyeSlashIcon } from 'phosphor-react-native/src/icons/EyeSlash';
import { FadersIcon } from 'phosphor-react-native/src/icons/Faders';
import { FileTextIcon } from 'phosphor-react-native/src/icons/FileText';
import { FilmSlateIcon } from 'phosphor-react-native/src/icons/FilmSlate';
import { ForkKnifeIcon } from 'phosphor-react-native/src/icons/ForkKnife';
import { GaugeIcon } from 'phosphor-react-native/src/icons/Gauge';
import { GraduationCapIcon } from 'phosphor-react-native/src/icons/GraduationCap';
import { HandCoinsIcon } from 'phosphor-react-native/src/icons/HandCoins';
import { HeartIcon } from 'phosphor-react-native/src/icons/Heart';
import { HouseIcon } from 'phosphor-react-native/src/icons/House';
import { InfoIcon } from 'phosphor-react-native/src/icons/Info';
import { KeyIcon } from 'phosphor-react-native/src/icons/Key';
import { LightbulbIcon } from 'phosphor-react-native/src/icons/Lightbulb';
import { LightningIcon } from 'phosphor-react-native/src/icons/Lightning';
import { LinkIcon } from 'phosphor-react-native/src/icons/Link';
import { ListBulletsIcon } from 'phosphor-react-native/src/icons/ListBullets';
import { LockSimpleIcon } from 'phosphor-react-native/src/icons/LockSimple';
import { MicrophoneIcon } from 'phosphor-react-native/src/icons/Microphone';
import { MoneyIcon } from 'phosphor-react-native/src/icons/Money';
import { MonitorIcon } from 'phosphor-react-native/src/icons/Monitor';
import { MoonIcon } from 'phosphor-react-native/src/icons/Moon';
import { PaletteIcon } from 'phosphor-react-native/src/icons/Palette';
import { PaperPlaneTiltIcon } from 'phosphor-react-native/src/icons/PaperPlaneTilt';
import { PauseIcon } from 'phosphor-react-native/src/icons/Pause';
import { PencilSimpleIcon } from 'phosphor-react-native/src/icons/PencilSimple';
import { PencilSimpleLineIcon } from 'phosphor-react-native/src/icons/PencilSimpleLine';
import { PiggyBankIcon } from 'phosphor-react-native/src/icons/PiggyBank';
import { PlusIcon } from 'phosphor-react-native/src/icons/Plus';
import { PlusCircleIcon } from 'phosphor-react-native/src/icons/PlusCircle';
import { PowerIcon } from 'phosphor-react-native/src/icons/Power';
import { ProhibitIcon } from 'phosphor-react-native/src/icons/Prohibit';
import { ReceiptIcon } from 'phosphor-react-native/src/icons/Receipt';
import { RobotIcon } from 'phosphor-react-native/src/icons/Robot';
import { RocketIcon } from 'phosphor-react-native/src/icons/Rocket';
import { ShieldIcon } from 'phosphor-react-native/src/icons/Shield';
import { ShieldCheckIcon } from 'phosphor-react-native/src/icons/ShieldCheck';
import { ShieldWarningIcon } from 'phosphor-react-native/src/icons/ShieldWarning';
import { ShoppingBagIcon } from 'phosphor-react-native/src/icons/ShoppingBag';
import { SignOutIcon } from 'phosphor-react-native/src/icons/SignOut';
import { SlidersHorizontalIcon } from 'phosphor-react-native/src/icons/SlidersHorizontal';
import { SnowflakeIcon } from 'phosphor-react-native/src/icons/Snowflake';
import { SunIcon } from 'phosphor-react-native/src/icons/Sun';
import { TargetIcon } from 'phosphor-react-native/src/icons/Target';
import { TranslateIcon } from 'phosphor-react-native/src/icons/Translate';
import { TrashIcon } from 'phosphor-react-native/src/icons/Trash';
import { TrendUpIcon } from 'phosphor-react-native/src/icons/TrendUp';
import { UserIcon } from 'phosphor-react-native/src/icons/User';
import { UsersThreeIcon } from 'phosphor-react-native/src/icons/UsersThree';
import { WalletIcon } from 'phosphor-react-native/src/icons/Wallet';
import { WarningCircleIcon } from 'phosphor-react-native/src/icons/WarningCircle';
import { WaveformIcon } from 'phosphor-react-native/src/icons/Waveform';
import { XIcon } from 'phosphor-react-native/src/icons/X';

// Phosphor icons (thin rounded outline, as in the reference design), one import per icon so the bundle stays small.
// Screens keep using <Icon name="…">; `filled` gives the solid variant (the active tab).
const ICONS = {
  home: HouseIcon,
  plusCircle: PlusCircleIcon,
  plus: PlusIcon,
  chat: ChatCircleDotsIcon,
  bot: RobotIcon,
  shield: ShieldIcon,
  shieldCheck: ShieldCheckIcon,
  shieldAlert: ShieldWarningIcon,
  chart: ChartPieSliceIcon,
  bars: ChartBarIcon,
  sliders: SlidersHorizontalIcon,
  chevronRight: CaretRightIcon,
  chevronLeft: CaretLeftIcon,
  arrowRight: ArrowRightIcon,
  arrowUp: ArrowUpIcon,
  arrowDownRight: ArrowDownRightIcon,
  arrowUpRight: ArrowUpRightIcon,
  arrowLeft: ArrowLeftIcon,
  check: CheckIcon,
  x: XIcon,
  clock: ClockIcon,
  gauge: GaugeIcon,
  moon: MoonIcon,
  sun: SunIcon,
  monitor: MonitorIcon,
  wallet: WalletIcon,
  card: CreditCardIcon,
  savings: PiggyBankIcon,
  cash: MoneyIcon,
  bank: BankIcon,
  transport: CarIcon,
  bus: BusIcon,
  food: ForkKnifeIcon,
  utilities: LightningIcon,
  shopping: ShoppingBagIcon,
  health: HeartIcon,
  entertainment: FilmSlateIcon,
  education: GraduationCapIcon,
  transfer: ArrowsLeftRightIcon,
  other: DotsThreeCircleIcon,
  coffee: CoffeeIcon,
  mic: MicrophoneIcon,
  wave: WaveformIcon,
  pen: PencilSimpleIcon,
  mail: EnvelopeSimpleIcon,
  lock: LockSimpleIcon,
  eye: EyeIcon,
  eyeOff: EyeSlashIcon,
  list: ListBulletsIcon,
  bulb: LightbulbIcon,
  rocket: RocketIcon,
  target: TargetIcon,
  calendar: CalendarBlankIcon,
  receipt: ReceiptIcon,
  power: PowerIcon,
  pause: PauseIcon,
  refresh: ArrowClockwiseIcon,
  download: DownloadSimpleIcon,
  file: FileTextIcon,
  user: UserIcon,
  family: UsersThreeIcon,
  share: ExportIcon,
  key: KeyIcon,
  cpu: CpuIcon,
  bell: BellIcon,
  send: PaperPlaneTiltIcon,
  link: LinkIcon,
  logout: SignOutIcon,
  info: InfoIcon,
  ban: ProhibitIcon,
  trend: TrendUpIcon,
  tune: FadersIcon,
  hand: HandCoinsIcon,
  swap: ArrowsDownUpIcon,
  backspace: BackspaceIcon,
  checkCircle: CheckCircleIcon,
  trash: TrashIcon,
  edit: PencilSimpleLineIcon,
  warning: WarningCircleIcon,
  palette: PaletteIcon,
  language: TranslateIcon,
  snow: SnowflakeIcon,
} satisfies Record<string, PhosphorIcon>;

export type IconName = keyof typeof ICONS;

// Decorative: hidden from screen readers (native props on iOS/Android, aria-hidden in the DOM).
const hidden =
  Platform.OS === 'web' ? { 'aria-hidden': true } : ({ accessibilityElementsHidden: true, importantForAccessibility: 'no' } as const);

export function Icon({
  name,
  size = 22,
  color,
  strokeWidth,
  filled,
}: {
  name: IconName;
  size?: number;
  color: ColorValue;
  /** Kept from the old stroke icons: 2.4 and up draws the bold weight (small chevrons, checks). */
  strokeWidth?: number;
  filled?: boolean;
}) {
  const C = ICONS[name];
  const weight = filled ? 'fill' : strokeWidth && strokeWidth >= 2.4 ? 'bold' : 'regular';
  return <C size={size} color={color as string} weight={weight} {...hidden} />;
}
