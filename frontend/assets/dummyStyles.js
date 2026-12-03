// Centralized, clean design tokens for PromptToInvoice

export const aiInvoiceModalStyles = {
  overlay: "fixed inset-0 z-50 flex items-center justify-center p-4",
  backdrop: "absolute inset-0 bg-slate-900/40 transition-opacity",
  modal:
    "relative z-10 w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xl",
  title: "text-lg font-semibold text-slate-900",
  description: "mt-1 text-sm text-slate-600 leading-relaxed",
  closeButton:
    "inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors",
  label: "block text-xs font-semibold uppercase tracking-wide text-slate-600 mb-2",
  textarea:
    "w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-100 transition",
  error:
    "mt-3 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700",
  actions: "mt-5 flex flex-wrap items-center justify-end gap-3",
  cancelButton:
    "px-4 py-2 rounded-xl border border-slate-300 bg-white text-sm font-medium text-slate-700 hover:bg-slate-50 transition",
  generateButton:
    "px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 disabled:opacity-60 transition",
};

export const businessProfileStyles = {
  pageContainer: "space-y-6 sm:space-y-8",

  headerContainer: "text-left",
  headerTitle: "text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight",
  headerSubtitle: "mt-1.5 text-sm sm:text-base text-slate-600 max-w-2xl",

  cardContainer:
    "bg-white rounded-2xl p-5 sm:p-6 lg:p-8 border border-slate-200 shadow-sm",
  cardHeaderContainer: "flex items-center gap-3 mb-6",
  cardIconContainer: "p-2.5 rounded-xl flex items-center justify-center",
  cardTitle: "text-lg sm:text-xl font-semibold text-slate-900",

  gridCols1: "grid grid-cols-1 gap-5 sm:gap-6",
  gridCols2: "grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6",
  gridCols2Lg: "grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8",
  gridColSpan2: "md:col-span-2",

  label: "block text-sm font-medium text-slate-700 mb-1.5",
  input:
    "w-full rounded-xl border border-slate-300 px-3.5 py-2.5 bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-600 transition",
  textarea:
    "w-full rounded-xl border border-slate-300 px-3.5 py-2.5 bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-600 transition",

  uploadArea:
    "border-2 border-dashed border-slate-300 rounded-2xl p-5 sm:p-6 bg-slate-50/50 transition-colors hover:border-slate-400 hover:bg-slate-50 group",
  uploadIconContainer:
    "w-12 h-12 mx-auto rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-500 shadow-sm",
  uploadSmallIconContainer:
    "w-11 h-11 mx-auto rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-500 shadow-sm",
  uploadTextTitle: "text-sm font-semibold text-slate-900",
  uploadTextSubtitle: "text-xs text-slate-500 mt-1",

  imagePreviewContainer: "text-center space-y-3",
  logoPreview:
    "w-40 h-28 mx-auto rounded-xl border border-slate-200 overflow-hidden flex items-center justify-center bg-white p-2",
  stampPreview:
    "w-32 h-24 mx-auto rounded-xl border border-slate-200 overflow-hidden flex items-center justify-center bg-white p-2",
  signaturePreview:
    "w-36 h-20 mx-auto rounded-xl border border-slate-200 overflow-hidden flex items-center justify-center bg-white p-2",

  buttonGroup: "flex flex-wrap gap-2 justify-center",
  changeButton:
    "inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-blue-50 text-blue-700 hover:bg-blue-100 transition cursor-pointer font-medium text-sm",
  removeButton:
    "inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-rose-50 text-rose-700 hover:bg-rose-100 transition font-medium text-sm",

  taxContainer: "bg-slate-50 rounded-2xl p-5 sm:p-6 border border-slate-200",
  taxInput:
    "w-28 rounded-xl border border-slate-300 px-3.5 py-2.5 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-600 transition font-semibold text-center",
  taxHelpText: "text-xs sm:text-sm text-slate-500 mt-3 leading-relaxed",

  actionContainer:
    "bg-white rounded-2xl p-5 sm:p-6 border border-slate-200 shadow-sm",
  actionInnerContainer:
    "flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4",
  actionButtonGroup:
    "flex flex-wrap items-center gap-3 justify-start",
  saveButton:
    "inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 text-white font-semibold text-sm hover:bg-blue-700 transition shadow-sm disabled:opacity-50 disabled:cursor-not-allowed",
  resetButton:
    "inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 hover:border-slate-400 transition font-medium text-sm",

  hoverScale: "transition-transform duration-200",
};

export const iconColors = {
  business: "bg-blue-50 text-blue-600",
  branding: "bg-indigo-50 text-indigo-600",
  assets: "bg-slate-100 text-slate-700",
};

export const customStyles = {
  inputPlaceholder: "placeholder:text-slate-400",
  taxPercentage: "text-xl font-bold text-slate-700",
};

export const aiReminderModalStyles = {
  overlay: "fixed inset-0 z-50 flex items-center justify-center p-4",
  backdrop: "absolute inset-0 bg-slate-900/40",
  modal:
    "relative z-10 max-w-2xl w-full bg-white rounded-2xl border border-slate-200 shadow-xl p-6",
  title: "text-lg font-semibold text-slate-900",
  description: "text-sm text-slate-500 mt-1",
  closeButton: "text-slate-400 hover:text-slate-600",
  label: "block text-sm font-medium text-slate-700",
  textarea:
    "mt-1 w-full text-slate-800 rounded-xl border border-slate-300 px-3 py-2 text-sm",
  error: "mt-3 text-sm text-rose-600",
  previewHeader: "text-sm font-medium text-slate-800",
  previewHelper: "text-xs text-slate-500",
  previewBox:
    "mt-2 bg-slate-50 border border-slate-200 rounded-xl p-3 min-h-[120px] text-sm whitespace-pre-wrap",
  previewPlaceholder: "text-slate-400",
  previewPlaceholderHighlight: "font-medium",
  actions: "mt-4 flex items-center justify-end gap-3",
  resetButton: "px-3 py-2 rounded-xl border border-slate-300 text-sm",
  copyButton: "px-3 py-2 rounded-xl border border-slate-300 text-sm",
  copyButtonEnabled: "bg-white hover:bg-slate-50",
  copyButtonDisabled: "opacity-50 cursor-not-allowed",
  generateButton: "px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-medium",
};

export const createInvoiceStyles = {
  pageContainer: "space-y-6 sm:space-y-8",
  mainGrid: "grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8",
  leftColumn: "lg:col-span-2 space-y-6 sm:space-y-8 min-w-0",
  rightColumn: "space-y-6 sm:space-y-8 min-w-0",

  headerContainer:
    "flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4",
  headerTitle: "text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight",
  headerSubtitle: "mt-1.5 text-sm sm:text-base text-slate-600 max-w-2xl",
  headerButtonContainer: "flex flex-wrap items-center gap-2.5 sm:gap-3",

  cardContainer:
    "bg-white rounded-2xl p-4 sm:p-6 lg:p-7 border border-slate-200 shadow-sm w-full",
  cardSmallContainer:
    "bg-white rounded-2xl p-4 sm:p-6 border border-slate-200 shadow-sm w-full",
  cardHeaderContainer: "flex items-center gap-3 mb-5",
  cardHeaderWithButton:
    "flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5",
  cardHeaderLeft: "flex items-center gap-3",
  cardIconContainer:
    "p-2.5 rounded-xl w-10 h-10 flex items-center justify-center shrink-0",
  cardTitle: "text-lg sm:text-xl font-semibold text-slate-900",
  cardSubtitle: "text-base sm:text-lg font-semibold text-slate-900 mb-4",

  gridCols1: "grid grid-cols-1 gap-5",
  gridCols2: "grid grid-cols-1 md:grid-cols-2 gap-5",
  gridCols3: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5",
  gridCols2Lg: "grid grid-cols-1 lg:grid-cols-2 gap-6",
  gridColSpan2: "md:col-span-2",
  currencyStatusGrid:
    "grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6 pt-6 border-t border-slate-100",

  label: "block text-sm font-medium text-slate-700 mb-1.5",
  labelWithMargin: "block text-sm font-medium text-slate-700 mb-2.5",
  input:
    "w-full rounded-xl border border-slate-300 px-3.5 py-2.5 bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-600 transition text-sm sm:text-base",
  inputMedium:
    "w-full rounded-xl border border-slate-300 px-3.5 py-2.5 bg-white text-slate-900 font-medium placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-600 transition text-sm sm:text-base",
  inputCenter:
    "w-full rounded-xl border border-slate-300 px-3.5 py-2.5 bg-white text-slate-900 text-center font-medium focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-600 transition text-sm sm:text-base",
  textarea:
    "w-full rounded-xl border border-slate-300 px-3.5 py-2.5 bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-600 transition text-sm sm:text-base",
  inputSmall:
    "w-full rounded-xl border border-slate-300 px-3.5 py-2.5 bg-white text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-600 transition text-sm",

  previewButton:
    "inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 hover:border-slate-400 transition font-medium text-sm shadow-sm",
  saveButton:
    "inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 text-white font-semibold text-sm hover:bg-blue-700 transition shadow-sm disabled:opacity-50 disabled:cursor-not-allowed",
  saveProfileButton:
    "inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100 transition text-sm font-semibold",
  addItemButton:
    "inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl border-2 border-dashed border-slate-300 text-slate-600 hover:border-blue-400 hover:text-blue-700 hover:bg-blue-50/40 transition font-medium text-sm w-full group",

  currencyContainer: "grid grid-cols-1 xs:grid-cols-2 gap-3",
  currencyButton:
    "flex items-center gap-3 px-4 py-3 rounded-xl border transition text-left",
  currencyButtonActive1:
    "border-emerald-600 bg-emerald-50 text-emerald-800 ring-1 ring-emerald-600",
  currencyButtonActive2:
    "border-blue-600 bg-blue-50 text-blue-800 ring-1 ring-blue-600",
  currencyButtonInactive:
    "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50",
  statusContainer: "hidden sm:flex flex-wrap gap-2",
  statusButton: "relative rounded-full transition focus:outline-none",
  statusButtonActive: "ring-2 ring-offset-2 ring-blue-600",
  statusButtonInactive: "opacity-75 hover:opacity-100",
  statusDropdown: "sm:hidden w-full",
  currencyBadge:
    "text-xs font-medium text-slate-600 bg-slate-100 px-3 py-1.5 rounded-lg self-start sm:self-auto",

  itemsTableHeader:
    "hidden lg:grid lg:grid-cols-12 gap-3 mb-2 px-3 text-xs font-semibold uppercase tracking-wider text-slate-500 items-center",
  itemsTableRow:
    "grid grid-cols-2 sm:grid-cols-12 gap-3 items-center rounded-xl border border-slate-200/80 lg:border-transparent bg-slate-50/60 lg:bg-transparent hover:bg-slate-50 p-3 sm:p-3.5 transition",
  itemsInput:
    "rounded-xl border border-slate-300 px-3 py-2.5 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-600 transition w-full min-w-0 text-sm",
  itemsNumberInput:
    "rounded-xl border border-slate-300 px-3 py-2.5 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-600 transition text-left sm:text-right w-full min-w-0 text-sm",
  itemsTotal:
    "font-semibold text-slate-900 flex items-center sm:justify-end min-w-0 text-sm whitespace-nowrap",
  itemsRemoveButton:
    "inline-flex items-center justify-center p-2 rounded-lg text-rose-600 hover:bg-rose-50 transition focus:outline-none",
  itemsFieldLabel: "block lg:hidden text-xs font-medium text-slate-600 mb-1",

  itemsListWrapper: "space-y-3",
  itemRow: "min-w-0",
  itemColDescription: "col-span-2 sm:col-span-5 lg:col-span-5 min-w-0",
  itemColQuantity: "col-span-1 sm:col-span-2 lg:col-span-2 min-w-0",
  itemColUnitPrice: "col-span-1 sm:col-span-2 lg:col-span-2 min-w-0",
  itemColTotal: "col-span-1 sm:col-span-2 lg:col-span-2 min-w-0",
  itemColRemove:
    "col-span-1 sm:col-span-1 lg:col-span-1 flex items-end sm:items-center justify-end sm:justify-center min-w-0",

  uploadArea:
    "border-2 border-dashed border-slate-300 rounded-2xl p-5 bg-slate-50/50 transition hover:border-slate-400 group",
  uploadSmallArea:
    "border-2 border-dashed border-slate-300 rounded-2xl p-5 bg-slate-50/50 transition hover:border-slate-400 group",
  imagePreviewContainer: "text-center space-y-3",
  logoPreview:
    "w-32 h-24 mx-auto rounded-xl border border-slate-200 overflow-hidden flex items-center justify-center bg-white p-2",
  stampPreview:
    "w-28 h-20 mx-auto rounded-xl border border-slate-200 overflow-hidden flex items-center justify-center bg-white p-2",
  signaturePreview:
    "w-32 h-16 mx-auto rounded-xl border border-slate-200 overflow-hidden flex items-center justify-center bg-white p-2",
  buttonGroup: "flex flex-wrap gap-2 justify-center",
  changeButton:
    "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 transition cursor-pointer text-xs sm:text-sm font-medium",
  removeButton:
    "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-50 text-rose-700 hover:bg-rose-100 transition text-xs sm:text-sm font-medium",
  uploadIconContainer:
    "w-11 h-11 mx-auto rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-500 shadow-sm",
  uploadSmallIconContainer:
    "w-10 h-10 mx-auto rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-500 shadow-sm",
  uploadTextTitle: "text-sm font-semibold text-slate-900",
  uploadTextSubtitle: "text-xs text-slate-500 mt-1",

  summaryRow:
    "flex items-center justify-between py-2.5 border-b border-slate-200",
  summaryLabel: "text-sm font-medium text-slate-600",
  summaryValue: "font-semibold text-slate-900",
  taxRow: "flex items-center justify-between py-2",
  totalRow:
    "flex items-center justify-between py-3 border-t border-slate-200",
  totalLabel: "text-base sm:text-lg font-bold text-slate-900",
  totalValue: "text-base sm:text-lg font-bold text-blue-600",

  hoverScale: "transition-transform duration-200",
  iconHover: "transition-transform duration-200",
};

export const createInvoiceIconColors = {
  invoice: "bg-blue-50 text-blue-600",
  billFrom: "bg-emerald-50 text-emerald-600",
  billTo: "bg-indigo-50 text-indigo-600",
  items: "bg-amber-50 text-amber-600",
};

export const createInvoiceCustomStyles = {
  inputPlaceholder: "placeholder:text-slate-400",
  currencySymbol: "text-lg font-semibold",
};

export const appShellStyles = {
  root: "min-h-screen bg-slate-50",
  layout: "lg:flex min-h-screen",

  sidebar:
    "hidden lg:block bg-white border-r border-slate-200 transition-all duration-300 ease-in-out relative shrink-0",
  sidebarCollapsed: "w-20",
  sidebarExpanded: "w-72",
  sidebarGradient: "hidden",
  sidebarContainer: "px-4 py-6 h-full flex flex-col justify-between",

  logoContainer: "mb-8 flex items-center justify-between gap-2 px-1",
  logoContainerCollapsed: "justify-center px-0",
  logoLink: "inline-flex items-center gap-2.5 group min-w-0",
  logoImage: "h-10 w-10 object-contain shrink-0",
  logoTextContainer: "min-w-0",
  logoText: "font-bold text-lg text-slate-900 tracking-tight truncate block",
  logoUnderline: "hidden",
  collapseButton:
    "p-1.5 rounded-lg border border-slate-200 bg-white text-slate-500 hover:text-slate-800 hover:bg-slate-50 transition",

  nav: "space-y-1.5",
  sidebarLink:
    "group flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition",
  sidebarLinkCollapsed: "justify-center px-2",
  sidebarLinkActive:
    "bg-blue-50 text-blue-700 border border-blue-100",
  sidebarLinkInactive:
    "text-slate-600 hover:text-slate-900 hover:bg-slate-100/80 border border-transparent",
  sidebarIcon: "shrink-0 transition-colors",
  sidebarIconActive: "text-blue-600",
  sidebarIconInactive: "text-slate-400 group-hover:text-slate-600",
  sidebarText: "flex-1 truncate",
  sidebarActiveIndicator: "w-1.5 h-1.5 rounded-full bg-blue-600",

  userSection: "mt-auto",
  userDivider: "border-t border-slate-200 pt-4",
  userDividerCollapsed: "px-0",
  userDividerExpanded: "px-1",
  logoutButton:
    "w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-rose-600 hover:bg-rose-50 transition group",
  logoutIcon: "w-5 h-5 shrink-0",
  collapseSection: "mt-3 flex justify-center",
  collapseButtonInner:
    "flex items-center gap-2 px-3 py-2 rounded-lg border border-slate-200 hover:border-slate-300 hover:bg-slate-50 transition text-xs font-medium text-slate-600 hover:text-slate-900",
  collapseButtonCollapsed: "justify-center w-10 px-0",

  mobileOverlay: "lg:hidden fixed inset-0 z-50",
  mobileBackdrop: "absolute inset-0 bg-slate-900/40 transition-opacity",
  mobileSidebar:
    "absolute inset-y-0 left-0 w-72 max-w-[85vw] bg-white border-r border-slate-200 p-5 overflow-y-auto shadow-xl",
  mobileHeader: "mb-6 flex items-center justify-between",
  mobileLogoLink: "inline-flex items-center gap-2.5",
  mobileLogoImage: "h-9 w-9 object-contain",
  mobileLogoText: "font-bold text-lg text-slate-900 tracking-tight",
  mobileCloseButton:
    "p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 transition",
  mobileCloseIcon: "w-5 h-5",
  mobileNav: "space-y-1.5",
  mobileNavLink:
    "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition",
  mobileNavLinkActive: "bg-blue-50 text-blue-700 border border-blue-100",
  mobileNavLinkInactive:
    "text-slate-600 hover:text-slate-900 hover:bg-slate-100",
  mobileLogoutSection: "mt-6 border-t border-slate-200 pt-4",
  mobileLogoutButton:
    "w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-rose-600 hover:bg-rose-50 transition",

  header:
    "flex flex-col sm:flex-row sm:items-center justify-between px-4 sm:px-6 lg:px-8 bg-white/95 border-b border-slate-200 sticky top-0 z-40 transition-shadow min-h-[72px]",
  headerScrolled: "shadow-sm",
  headerNotScrolled: "shadow-none",
  headerTopSection:
    "flex items-center justify-between sm:justify-start w-full sm:w-auto py-3 sm:py-0 min-w-0",
  headerContent: "flex items-center gap-3 sm:gap-4 min-w-0",
  mobileMenuButton:
    "lg:hidden inline-flex items-center justify-center p-2 rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 transition shrink-0",
  mobileMenuIcon: "w-5 h-5",
  desktopCollapseButton:
    "hidden lg:flex items-center justify-center p-2 rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 transition shrink-0",
  welcomeContainer: "flex flex-col min-w-0",
  welcomeTitle:
    "text-base sm:text-lg lg:text-xl font-bold text-slate-900 tracking-tight truncate",
  welcomeName: "text-blue-600",
  welcomeSubtitle: "text-xs sm:text-sm text-slate-500 mt-0.5 truncate",
  mobileUserAvatar: "lg:hidden flex items-center gap-2 shrink-0",
  mobileAvatar:
    "w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white text-xs font-semibold",

  headerActions:
    "flex items-center justify-between sm:justify-end gap-3 pb-3 sm:pb-0 border-t border-slate-100 sm:border-t-0 pt-2.5 sm:pt-0",
  ctaButton:
    "group inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 text-white font-semibold shadow-sm hover:bg-blue-700 transition text-sm flex-1 sm:flex-none",
  ctaIcon: "w-4 h-4 text-white shrink-0",
  ctaArrow: "hidden",
  userSectionDesktop:
    "hidden md:flex items-center gap-3 pl-3 border-l border-slate-200",
  userInfo: "hidden sm:block text-right min-w-0",
  userName: "text-sm font-medium text-slate-900 truncate max-w-[160px]",
  userEmail: "text-xs text-slate-500 truncate max-w-[160px]",
  userAvatarContainer: "relative shrink-0",
  userAvatar:
    "w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white text-sm font-semibold shadow-sm",
  userAvatarBorder: "hidden",
  userStatus:
    "absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-500 rounded-full border-2 border-white",

  main: "p-4 sm:p-6 lg:p-8",
  mainContainer: "max-w-7xl mx-auto",
};

export const dashboardStyles = {
  pageContainer: "space-y-6 sm:space-y-8",

  headerContainer: "text-left",
  headerTitle: "text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight",
  headerSubtitle: "mt-1.5 text-sm sm:text-base text-slate-600 max-w-2xl",

  kpiGrid: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6",

  mainGrid: "grid grid-cols-1 xl:grid-cols-4 gap-6 lg:gap-8",
  sidebarColumn: "xl:col-span-1 space-y-6",
  contentColumn: "xl:col-span-3 min-w-0",

  cardContainer: "bg-white rounded-2xl border border-slate-200 shadow-sm",
  cardContainerOverflow:
    "bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden",

  quickStatsCard:
    "bg-slate-900 rounded-2xl p-6 text-white shadow-sm",
  quickStatsTitle: "font-semibold text-base sm:text-lg mb-4",
  quickStatsRow: "flex justify-between items-center text-sm",
  quickStatsLabel: "text-slate-300",
  quickStatsValue: "font-semibold text-white",

  quickActionsContainer: "space-y-2.5",
  quickActionButton:
    "w-full flex items-center gap-3 p-3 rounded-xl transition group text-sm",
  quickActionIconContainer: "p-2 rounded-lg shrink-0",
  quickActionText: "font-medium",

  quickActionBlue: "bg-blue-50 text-blue-700 hover:bg-blue-100",
  quickActionGray: "bg-slate-50 text-slate-700 hover:bg-slate-100",

  tableHeader: "px-5 sm:px-6 py-4 sm:py-5 border-b border-slate-200",
  tableHeaderContent:
    "flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2",
  tableTitle: "text-lg font-semibold text-slate-900",
  tableSubtitle: "text-sm text-slate-500 mt-0.5",
  tableActionButton:
    "inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-700 transition self-start sm:self-auto",

  tableContainer: "overflow-x-auto",
  table: "w-full",
  tableHead: "bg-slate-50 border-b border-slate-200",
  tableHeaderCell:
    "px-6 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider",
  tableHeaderCellRight:
    "px-6 py-3.5 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider",
  tableBody: "divide-y divide-slate-200",
  tableRow: "hover:bg-slate-50/80 transition-colors group cursor-pointer",
  tableCell: "px-6 py-4",

  clientAvatar:
    "w-10 h-10 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center font-semibold shrink-0",
  clientInfo:
    "font-medium text-slate-900 group-hover:text-blue-600 transition-colors",
  clientSubInfo: "text-xs text-slate-500 mt-0.5",

  amountCell: "font-semibold text-slate-900 whitespace-nowrap",
  dateCell: "text-sm text-slate-600 whitespace-nowrap",

  actionButton:
    "inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-slate-700 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition",

  emptyState: "px-6 py-12 text-center",
  emptyStateIcon: "w-10 h-10 mx-auto text-slate-300",
  emptyStateText: "text-slate-500 space-y-2",
  emptyStateMessage: "font-medium text-slate-700",
  emptyStateAction:
    "inline-flex items-center justify-center mt-2 px-4 py-2 rounded-xl bg-blue-50 text-blue-700 hover:bg-blue-100 text-sm font-semibold transition",

  quickActionIconBlue: "bg-blue-100 text-blue-700",
  quickActionIconGray: "bg-white border border-slate-200 text-slate-600",
};

export const invoicesStyles = {
  pageContainer: "space-y-6 sm:space-y-8",

  headerContainer:
    "flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4",
  headerTitle: "text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight",
  headerSubtitle: "mt-1.5 text-sm sm:text-base text-slate-600 max-w-2xl",
  headerActions: "flex flex-wrap items-center gap-2.5 sm:gap-3",
  aiButton:
    "inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-800 hover:bg-slate-50 hover:border-slate-400 transition font-medium text-sm shadow-sm",
  createButton:
    "inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 text-white font-semibold text-sm hover:bg-blue-700 transition shadow-sm",

  statsGrid: "grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5",
  statCard:
    "bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-sm",
  statValue: "text-xl sm:text-2xl font-bold text-slate-900",
  statLabel: "text-xs sm:text-sm text-slate-500 mt-1",

  filtersCard:
    "bg-white rounded-2xl p-4 sm:p-6 border border-slate-200 shadow-sm",
  filtersHeader:
    "flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-5",
  filtersHeaderLeft: "flex items-center gap-2.5",
  filtersIconContainer: "p-2 rounded-xl bg-blue-50 text-blue-600",
  filtersTitle: "text-lg font-semibold text-slate-900",
  filtersCount: "text-sm text-slate-500",
  filtersCountNumber: "font-semibold text-slate-900",

  filtersGrid: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4",
  searchContainer: "md:col-span-2",
  filterLabel: "block text-xs sm:text-sm font-medium text-slate-700 mb-1.5",
  searchInputContainer: "relative",
  searchIcon:
    "absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none",
  searchInput:
    "w-full rounded-xl border border-slate-300 pl-10 pr-4 py-2.5 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-600 transition",
  selectInput:
    "w-full rounded-xl border border-slate-300 px-3.5 py-2.5 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-600 transition",

  dateRangeContainer: "md:col-span-2",
  dateRangeFlex: "flex flex-col sm:flex-row sm:items-center gap-2.5",
  dateInput:
    "w-full sm:flex-1 min-w-0 rounded-xl border border-slate-300 px-3.5 py-2.5 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-600 transition",
  dateSeparator: "hidden sm:flex items-center justify-center",
  dateSeparatorText: "text-slate-400 text-xs font-medium",

  filtersFooter:
    "flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mt-5 pt-5 border-t border-slate-200",
  perPageContainer: "flex items-center gap-2.5",
  perPageLabel: "text-sm font-medium text-slate-700",
  perPageSelect:
    "rounded-xl border border-slate-300 px-3 py-2 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-600 transition",
  resetButton:
    "inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 transition font-medium text-sm",

  tableCard:
    "bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden",
  tableHeader: "px-5 sm:px-6 py-4 sm:py-5 border-b border-slate-200",
  tableHeaderContent: "flex items-center gap-2",
  tableTitle: "text-lg font-semibold text-slate-900",
  tableSubtitle: "text-sm text-slate-500 mt-0.5",
  tableSubtitleBold: "font-medium text-slate-800",

  tableContainer: "overflow-x-auto",
  table: "w-full",
  tableHead: "bg-slate-50 border-b border-slate-200",
  tableHeaderCell:
    "cursor-pointer px-6 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider hover:bg-slate-100/70 transition-colors",
  tableHeaderCellRight:
    "px-6 py-3.5 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider",
  tableBody: "divide-y divide-slate-200",
  tableRow: "hover:bg-slate-50/70 transition-colors group",

  clientCell: "px-6 py-4",
  clientContainer: "flex items-center gap-3.5",
  clientAvatar:
    "w-10 h-10 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center font-semibold shrink-0",
  clientInfo:
    "font-medium text-slate-900 group-hover:text-blue-600 transition-colors",
  clientId: "text-xs text-slate-500 mt-0.5",
  clientEmail: "text-xs text-slate-400 mt-0.5 hidden md:block",

  amountCell: "px-6 py-4 font-semibold text-slate-900 whitespace-nowrap",
  statusCell: "px-6 py-4",
  dateCell: "px-6 py-4 text-sm text-slate-600 whitespace-nowrap",

  actionsCell: "px-6 py-4 text-right",
  actionsContainer: "flex items-center justify-end gap-2",
  viewButton:
    "inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-slate-700 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition",
  sendButton:
    "inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-lg transition",
  buttonIcon: "w-4 h-4",

  emptyState: "px-6 py-12 text-center",
  emptyStateIconContainer:
    "w-14 h-14 mx-auto bg-slate-100 rounded-full flex items-center justify-center",
  emptyStateIcon: "w-7 h-7 text-slate-400",
  emptyStateText: "text-slate-500 space-y-2.5",
  emptyStateTitle: "font-semibold text-base text-slate-900",
  emptyStateMessage: "text-sm max-w-md mx-auto text-slate-500",
  emptyStateAction:
    "inline-flex items-center justify-center mt-2 px-4 py-2 rounded-xl bg-blue-50 text-blue-700 hover:bg-blue-100 text-sm font-semibold transition",

  paginationContainer: "px-5 sm:px-6 py-4 bg-slate-50 border-t border-slate-200",
  pagination:
    "flex flex-col sm:flex-row items-center justify-between gap-3",
  paginationText: "text-sm text-slate-600",
  paginationControls: "flex flex-wrap items-center justify-center gap-2",
  paginationButton:
    "inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition",
  paginationNumbers: "flex items-center gap-1",
  paginationNumber:
    "w-9 h-9 rounded-xl text-sm font-medium transition",
  paginationNumberActive: "bg-blue-600 text-white shadow-sm",
  paginationNumberInactive: "text-slate-600 hover:bg-slate-200/70",
};

export const featuresStyles = {
  section: "py-20 sm:py-24 bg-white border-t border-slate-200/80",
  backgroundBlob1: "hidden",
  backgroundBlob2: "hidden",
  backgroundBlob3: "hidden",

  container: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8",

  headerContainer: "text-center max-w-2xl mx-auto mb-14 sm:mb-16",
  badge:
    "inline-flex items-center px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-100 mb-5",
  badgeDot: "w-2 h-2 bg-blue-600 rounded-full mr-2",
  badgeText: "text-xs sm:text-sm font-semibold text-blue-700",
  title:
    "text-3xl sm:text-4xl lg:text-5xl font-bold text-slate-900 tracking-tight",
  titleGradient: "text-blue-600",
  subtitle:
    "mt-4 text-base sm:text-lg text-slate-600 leading-relaxed",

  featuresGrid: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8",

  featureCard:
    "group bg-slate-50/70 hover:bg-white rounded-2xl p-6 sm:p-7 border border-slate-200 hover:border-slate-300 shadow-sm hover:shadow-md transition-all duration-200",
  featureCardGradient: "hidden",
  featureCardBorder: "hidden",
  featureCardContent: "flex flex-col gap-4",
  featureCardIconContainer:
    "w-11 h-11 flex items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm",
  featureCardTextContainer: "flex-1 min-w-0",
  featureCardTitle:
    "text-lg sm:text-xl font-semibold text-slate-900",
  featureCardDescription:
    "mt-2 text-sm sm:text-base text-slate-600 leading-relaxed",
  featureCardCta: "hidden",
  featureCardCtaText: "text-sm font-medium",
  featureCardCtaIcon: "w-4 h-4 ml-1",

  bottomCtaContainer: "mt-12 sm:mt-14 text-center",
  bottomCtaButton:
    "group inline-flex items-center justify-center px-6 py-3.5 bg-slate-900 hover:bg-slate-800 text-white text-sm sm:text-base font-semibold rounded-xl shadow-sm transition",
  bottomCtaButtonText: "Start creating free",
  bottomCtaButtonIcon:
    "w-4 h-4 ml-2 transform group-hover:translate-x-0.5 transition-transform",
};

export const heroStyles = {
  section:
    "relative pt-24 pb-16 sm:pt-28 sm:pb-24 bg-slate-50 overflow-x-clip",

  bgElement1: "hidden",
  bgElement2: "hidden",
  bgElement3: "hidden",
  gridPattern: "hidden",

  container: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8",
  grid: "grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center",

  content: "lg:col-span-6 space-y-7",
  contentInner: "space-y-6",

  badge:
    "inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-slate-200 shadow-sm",
  badgeDot: "w-2 h-2 rounded-full bg-emerald-500",
  badgeText: "text-xs sm:text-sm font-medium text-slate-700",

  heading:
    "text-4xl sm:text-5xl lg:text-6xl font-bold leading-[1.1] tracking-tight text-slate-900",
  headingLine1: "text-slate-900",
  headingLine2: "text-blue-600",
  headingLine3: "text-slate-900",

  description:
    "text-base sm:text-lg lg:text-xl text-slate-600 leading-relaxed max-w-xl",
  descriptionHighlight: "font-semibold text-slate-900",

  ctaContainer: "flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4",
  primaryButton:
    "group inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-xl bg-blue-600 text-white text-sm sm:text-base font-semibold shadow-sm hover:bg-blue-700 transition",
  primaryButtonOverlay: "hidden",
  primaryButtonText: "",
  primaryButtonIcon:
    "w-4 h-4 group-hover:translate-x-0.5 transition-transform",
  secondaryButton:
    "group inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-white border border-slate-300 text-slate-700 text-sm sm:text-base font-semibold shadow-sm hover:bg-slate-50 hover:border-slate-400 transition",
  secondaryButtonIcon:
    "w-4 h-4 group-hover:translate-y-0.5 transition-transform",

  featuresGrid:
    "grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-slate-200/80",
  featureItem: "flex items-center gap-3",
  featureIcon:
    "w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-blue-600 shadow-sm shrink-0",
  featureText: "min-w-0",
  featureLabel: "font-semibold text-sm text-slate-900",
  featureDesc: "text-xs text-slate-500",

  demoColumn: "lg:col-span-6 relative w-full",
  demoFloating1: "hidden",
  demoFloating2: "hidden",
  demoContainer: "relative w-full",

  demoCard:
    "bg-white rounded-2xl shadow-lg border border-slate-200 p-5 sm:p-7 w-full",
  cardHeader:
    "flex flex-col xs:flex-row items-start xs:items-center justify-between pb-5 border-b border-slate-200 gap-3",
  cardLogoContainer: "flex items-center gap-3",
  cardLogo:
    "w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white font-bold text-sm shrink-0",
  cardClient: "flex flex-col",
  cardClientName: "font-semibold text-slate-900 text-base",
  cardClientGst: "text-xs text-slate-500",
  cardInvoiceInfo: "xs:text-right",
  cardInvoiceLabel:
    "text-[11px] font-semibold text-slate-400 uppercase tracking-wider",
  cardInvoiceNumber: "font-bold text-slate-900 text-base",
  cardStatus:
    "inline-block text-xs text-emerald-700 font-semibold bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full mt-1",

  itemsContainer: "py-5 space-y-2.5",
  itemRow:
    "flex justify-between items-center gap-3 p-2.5 rounded-xl bg-slate-50/80 border border-slate-100",
  itemDot: "w-2 h-2 rounded-full bg-blue-600 shrink-0",
  itemDescription: "text-slate-700 font-medium text-sm min-w-0 truncate",
  itemAmount: "font-semibold text-slate-900 text-sm whitespace-nowrap shrink-0",

  calculationContainer: "space-y-2 pt-4 border-t border-slate-200",
  calculationRow: "flex justify-between text-sm",
  calculationLabel: "text-slate-500",
  calculationValue: "font-medium text-slate-900",
  totalRow:
    "flex justify-between items-baseline text-base sm:text-lg font-bold pt-3 border-t border-slate-200",
  totalLabel: "text-slate-900",
  totalValue: "text-blue-600 font-bold",

  actionButtons: "flex flex-col sm:flex-row gap-3 pt-5",
  previewButton:
    "flex-1 px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-700 text-sm font-medium hover:bg-slate-50 transition text-center",
  previewButtonText: "",
  sendButton:
    "flex-1 px-4 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-semibold shadow-sm hover:bg-blue-700 transition text-center",
  sendButtonText: "",

  aiIndicator:
    "mt-4 pt-3.5 border-t border-slate-100 flex items-start sm:items-center gap-2 text-xs sm:text-sm text-slate-600",
  aiIndicatorContent: "flex flex-wrap items-center gap-1.5",
  aiIndicatorDot: "w-2 h-2 rounded-full bg-emerald-500 shrink-0",
  aiIndicatorText: "font-medium text-slate-800",

  cornerAccent1: "hidden",
  cornerAccent2: "hidden",
  cardBackground: "hidden",
  scrollIndicator: "hidden",
  scrollContainer: "hidden",
  scrollText: "",
  scrollBar: "",
  scrollDot: "",
};

export const invoicePreviewStyles = {
  pageContainer: "min-h-screen p-4 sm:p-6 bg-slate-50",
  container: "max-w-5xl mx-auto",
  noPrint: "no-print",

  headerContainer:
    "flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6",
  headerTitle: "text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight",
  headerSubtitle: "mt-1 text-sm sm:text-base text-slate-600",
  headerInvoiceNumber: "font-semibold text-blue-600",
  headerActions: "flex flex-wrap items-center gap-2.5 sm:gap-3",
  sendReminderButton:
    "inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 transition font-medium text-sm",
  editInvoiceButton:
    "inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 transition font-medium text-sm shadow-sm",
  printButton:
    "inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 text-white font-semibold text-sm hover:bg-blue-700 transition shadow-sm",

  printArea: "print-preview-container",
  printHeader: "print-preview-header",
  companyInfo: "print-preview-company-info",
  logo: "print-preview-logo",
  invoiceFromLabel:
    "text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1",
  companyName: "text-xl font-bold text-slate-900 mb-1.5",
  companyAddress: "text-sm text-slate-600 print-preview-address mb-1",
  companyContact: "flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate-600",
  invoiceInfo: "print-preview-invoice-info",
  invoiceTitle: "text-2xl font-bold text-slate-900 mb-1",
  invoiceNumber: "text-base text-slate-600 mb-3",
  invoiceDetails: "space-y-1.5 text-sm",
  invoiceDetailRow: "flex justify-between gap-6",
  invoiceDetailLabel: "text-slate-500 font-medium",
  invoiceDetailValue: "font-semibold text-slate-900",

  statusPaid: "text-emerald-600",
  statusUnpaid: "text-amber-600",
  statusOverdue: "text-rose-600",
  statusDraft: "text-slate-600",

  section: "print-preview-section",
  flexContainer: "print-preview-flex",
  billToLabel:
    "text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2",
  clientName: "font-semibold text-slate-900 text-base sm:text-lg",
  clientDetails: "space-y-1",
  clientText: "text-sm text-slate-600 break-words",
  paymentDetailsLabel:
    "text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2",
  paymentDetails: "space-y-2 text-sm",
  paymentDetailRow: "flex justify-between gap-4",
  paymentDetailLabel: "text-slate-500",
  paymentDetailValue: "font-medium text-slate-900",

  table: "print-preview-table",
  tableHeader:
    "text-xs font-semibold text-slate-500 uppercase tracking-wider",
  tableCell: "font-medium text-slate-800",
  tableCellRight: "text-right",
  tableCellBold: "font-semibold",

  notesLabel: "text-sm font-semibold text-slate-700 mb-2",
  notesContent:
    "text-sm text-slate-600 bg-slate-50 p-3.5 rounded-lg border border-slate-200 whitespace-pre-line",

  signatureLabel: "text-sm font-medium text-slate-700 mb-2",
  signatureContainer: "text-center",
  signatureImage: "print-preview-signature mx-auto",
  signatureName: "font-semibold border-t border-slate-300 pt-1",
  signatureTitle: "text-xs text-slate-500 mt-1",
  stampLabel: "text-sm font-medium text-slate-700 mb-2",
  stampContainer: "text-center",
  stampImage: "print-preview-stamp mx-auto",
  placeholderContainer:
    "h-16 flex items-center justify-center text-xs text-slate-400 border border-dashed border-slate-300 rounded-lg",

  totalsContainer: "print-preview-totals",
  totalsRow: "flex justify-between gap-4",
  totalsLabel: "text-sm font-medium text-slate-600",
  totalsValue: "text-sm font-semibold text-slate-900",
  totalDivider: "border-t border-slate-300 my-2 pt-2",
  totalAmountLabel: "text-base sm:text-lg font-bold text-slate-900",
  totalAmountValue: "text-base sm:text-lg font-bold text-slate-900",

  footer: "print-preview-section border-t border-slate-200 pt-4",
  footerText: "text-center text-sm text-slate-600",
  footerSubText: "text-center text-xs text-slate-400 mt-1.5",

  emptyStateContainer: "max-w-lg mx-auto py-12",
  emptyStateCard:
    "bg-white rounded-2xl p-8 border border-slate-200 shadow-sm text-center",
  emptyStateIconContainer:
    "w-14 h-14 mx-auto bg-rose-50 rounded-full flex items-center justify-center text-rose-600 mb-4",
  emptyStateIcon: "w-7 h-7",
  emptyStateTitle: "text-xl font-semibold text-slate-900",
  emptyStateMessage: "text-slate-600 mt-2 text-sm max-w-md mx-auto",
  emptyStateButton:
    "inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 text-white font-semibold text-sm hover:bg-blue-700 transition shadow-sm",
};

export const pricingStyles = {
  section: "py-20 sm:py-24 bg-slate-50 border-t border-slate-200/80",
  bgElement1: "hidden",
  bgElement2: "hidden",
  bgElement3: "hidden",

  container: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8",

  headerContainer: "text-center max-w-2xl mx-auto mb-12 sm:mb-14",
  badge:
    "inline-flex items-center px-3.5 py-1.5 rounded-full bg-white border border-slate-200 shadow-sm mb-5",
  badgeDot: "w-2 h-2 bg-blue-600 rounded-full mr-2",
  badgeText: "text-xs sm:text-sm font-semibold text-slate-700",
  title:
    "text-3xl sm:text-4xl lg:text-5xl font-bold text-slate-900 tracking-tight mb-4",
  titleGradient: "text-blue-600",
  description:
    "text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl mx-auto mb-7",

  billingToggle:
    "inline-flex flex-wrap items-center justify-center gap-1 bg-white rounded-2xl p-1.5 border border-slate-200 shadow-sm",
  billingButton:
    "inline-flex items-center justify-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl text-sm font-semibold transition",
  billingButtonActive: "bg-blue-600 text-white shadow-sm",
  billingButtonInactive: "text-slate-600 hover:text-slate-900",
  billingBadge:
    "text-xs font-semibold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full whitespace-nowrap",

  grid: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8 items-stretch",

  additionalInfo: "mt-12 sm:mt-14 text-center",
  featuresCard:
    "bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-sm max-w-2xl mx-auto",
  featuresTitle: "text-lg sm:text-xl font-bold text-slate-900 mb-4",
  featuresGrid:
    "grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm sm:text-base text-slate-600 text-left",
  featureItem: "flex items-center gap-2.5",
  featureDot: "w-2 h-2 rounded-full bg-blue-600 shrink-0",

  faqCta: "mt-10 text-center",
  faqText: "text-sm sm:text-base text-slate-600",
  contactLink:
    "text-blue-600 font-semibold hover:text-blue-700 underline-offset-4 hover:underline transition",
};

export const pricingCardStyles = {
  card: "relative bg-white rounded-2xl p-6 sm:p-8 border flex flex-col justify-between transition-shadow duration-200",
  cardPopular: "border-2 border-blue-600 shadow-lg",
  cardRegular: "border-slate-200 shadow-sm hover:shadow-md",

  popularBadge: "mb-4 flex justify-center",
  popularBadgeContent:
    "bg-blue-50 text-blue-700 border border-blue-200 px-3 py-1 rounded-full text-xs font-semibold",

  gradientOverlay: "hidden",
  animatedBorder: "hidden",

  content: "flex flex-col flex-1",

  header: "text-center mb-6",
  title: "text-xl sm:text-2xl font-bold",
  titlePopular: "text-slate-900",
  titleRegular: "text-slate-900",
  description: "text-sm text-slate-600 mt-1.5",

  priceContainer: "text-center mb-6 pb-6 border-b border-slate-100",
  priceWrapper: "flex items-baseline justify-center gap-1",
  price: "text-4xl font-bold tracking-tight",
  pricePopular: "text-blue-600",
  priceRegular: "text-slate-900",
  period: "text-slate-500 text-sm font-medium",
  annualBadge:
    "text-xs text-emerald-700 font-semibold bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full mt-2 inline-block",

  featuresList: "space-y-3 mb-7 flex-1",
  featureItem: "flex items-start gap-2.5 text-slate-600",
  featureIcon:
    "w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5",
  featureIconPopular: "bg-blue-50 text-blue-600",
  featureIconRegular: "bg-slate-100 text-slate-600",
  featureText: "text-sm leading-relaxed",

  ctaButton:
    "w-full py-3 px-5 rounded-xl text-sm font-semibold transition cursor-pointer text-center",
  ctaButtonPopular: "bg-blue-600 text-white shadow-sm hover:bg-blue-700",
  ctaButtonRegular:
    "bg-white border border-slate-300 text-slate-800 hover:border-slate-400 hover:bg-slate-50",
  ctaButtonText: "inline-block",
  ctaButtonTextPopular: "",
  ctaButtonTextRegular: "",

  cornerAccent1: "hidden",
  cornerAccent2: "hidden",
};

export const authStyles = {
  pageContainer: "min-h-screen bg-slate-50 text-slate-900 antialiased",
  authContainer: "flex items-center justify-center py-12 sm:py-20 px-4 sm:px-6",
  authCard:
    "w-full max-w-md bg-white rounded-2xl shadow-sm border border-slate-200 p-6 sm:p-8",
  authTitle: "text-2xl font-bold text-slate-900 mb-1",
  authSubtitle: "text-sm text-slate-500 mb-6",
  errorContainer:
    "mb-4 text-sm text-rose-700 bg-rose-50 border border-rose-200 p-3 rounded-xl",
  form: "space-y-4",
  formField: "block text-sm font-medium text-slate-700 mb-1.5",
  input:
    "w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-600 transition",
  passwordContainer: "relative",
  passwordInput:
    "w-full rounded-xl border border-slate-300 px-3.5 py-2.5 pr-14 text-sm outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-600 transition",
  passwordToggle:
    "absolute right-2.5 top-1/2 -translate-y-1/2 px-2 py-1 rounded-lg text-xs font-medium text-slate-500 hover:text-slate-800 hover:bg-slate-100 focus:outline-none",
  submitButton:
    "w-full inline-flex justify-center items-center px-4 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition shadow-sm",
  submitButtonDisabled: "disabled:opacity-50 disabled:cursor-not-allowed",
  footerContainer: "mt-6 text-center text-sm text-slate-600",
  footerLink: "text-blue-600 font-medium hover:underline",
  eyeIcon: "w-5 h-5",
  eyeOffIcon: "w-5 h-5",
};

export const navbarStyles = {
  header:
    "fixed top-0 w-full z-30 bg-white/95 border-b border-slate-200",
  container: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8",
  nav: "flex items-center justify-between h-16",

  logoSection: "flex items-center gap-6",
  logoLink: "inline-flex items-center gap-2.5",
  logoImage: "h-9 w-9 object-contain",
  logoText: "font-bold text-lg text-slate-900 tracking-tight",

  desktopNav: "hidden md:flex items-center space-x-6",
  navLink:
    "text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors",
  navLinkInactive:
    "text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors",

  authSection: "hidden md:flex items-center gap-3",
  signInButton:
    "text-sm font-medium text-slate-700 hover:text-slate-900 transition px-3.5 py-2 rounded-xl hover:bg-slate-100",
  signUpButton:
    "group inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-semibold shadow-sm hover:bg-blue-700 transition",
  signUpOverlay: "hidden",
  signUpText: "",
  signUpIcon:
    "w-4 h-4 group-hover:translate-x-0.5 transition-transform",

  mobileMenuButton:
    "md:hidden p-2.5 rounded-xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 transition",
  mobileMenuIcon: "relative w-5 h-5",
  mobileMenuLine1:
    "absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-0.5 bg-slate-700 rounded-full transition-all duration-200",
  mobileMenuLine1Open: "rotate-45 translate-y-0",
  mobileMenuLine1Closed: "-translate-y-1.5",
  mobileMenuLine2:
    "absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-0.5 bg-slate-700 rounded-full transition-all duration-200",
  mobileMenuLine2Open: "opacity-0",
  mobileMenuLine2Closed: "opacity-100",
  mobileMenuLine3:
    "absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-0.5 bg-slate-700 rounded-full transition-all duration-200",
  mobileMenuLine3Open: "-rotate-45 translate-y-0",
  mobileMenuLine3Closed: "translate-y-1.5",

  mobileMenu: "md:hidden border-t border-slate-200 bg-white",
  mobileMenuContainer: "px-4 sm:px-6 py-4 space-y-2",
  mobileNavLink:
    "block px-3 py-2 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-50",
  mobileAuthSection: "pt-3 mt-2 border-t border-slate-100 space-y-2",
  mobileSignIn:
    "block w-full text-center px-4 py-2.5 rounded-xl border border-slate-300 text-sm font-medium text-slate-700 hover:bg-slate-50",
  mobileSignUp:
    "block w-full text-center px-4 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700",
};

export const kpiCardStyles = {
  cardContainer:
    "bg-white rounded-2xl p-5 sm:p-6 border border-slate-200 shadow-sm hover:shadow-md transition-shadow",
  animatedBackground: "hidden",
  cornerAccent: "hidden",

  content: "relative",
  headerContainer: "flex items-center justify-between",
  mainContent: "flex-1 min-w-0",
  iconTrendContainer: "flex items-center justify-between gap-3 mb-4",

  iconContainer:
    "p-2.5 rounded-xl flex items-center justify-center shrink-0",
  icon: "w-5 h-5",

  trendBadge:
    "inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border text-xs font-medium",
  trendBadgePositive: "text-emerald-700 bg-emerald-50 border-emerald-200",
  trendBadgeNegative: "text-rose-700 bg-rose-50 border-rose-200",
  trendBadgeNeutral: "text-slate-600 bg-slate-50 border-slate-200",
  trendIcon: "w-3 h-3",
  trendIconNegative: "rotate-180",

  textContent: "space-y-1",
  title: "text-xs font-semibold text-slate-500 uppercase tracking-wider",
  value: "text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight truncate",

  hint: "text-xs text-slate-500 font-medium flex items-center gap-1.5 pt-1",
  hintIcon: "w-3.5 h-3.5 text-slate-400 shrink-0",

  progressContainer: "mt-4 space-y-2",
  progressLabels: "flex justify-between text-xs text-slate-500",
  progressBar: "w-full bg-slate-200 rounded-full h-1.5 overflow-hidden",
  progressFill: "h-1.5 rounded-full transition-all duration-500",

  iconColors: {
    default: "bg-blue-50 text-blue-600",
    revenue: "bg-emerald-50 text-emerald-600",
    growth: "bg-blue-50 text-blue-600",
    document: "bg-indigo-50 text-indigo-600",
    clock: "bg-amber-50 text-amber-600",
  },

  progressWidths: {
    revenue: "75%",
    growth: "85%",
    default: "65%",
  },
};

export const loginStyles = {
  root: "min-h-screen bg-slate-50 text-slate-900 antialiased flex flex-col justify-center",
  container: "flex items-center justify-center py-12 px-4 sm:px-6",

  formContainer:
    "w-full max-w-md bg-white rounded-2xl shadow-sm border border-slate-200 p-6 sm:p-8",
  title: "text-2xl font-bold text-slate-900 mb-1",
  subtitle: "text-sm text-slate-500 mb-6",

  error:
    "mb-4 text-sm text-rose-700 bg-rose-50 border border-rose-200 p-3 rounded-xl",

  form: "space-y-4",
  formGroup: "",
  label: "block text-sm font-medium text-slate-700 mb-1.5",
  input:
    "w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-600 transition",
  passwordContainer: "relative",
  passwordInput:
    "w-full rounded-xl border border-slate-300 px-3.5 py-2.5 pr-14 text-sm outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-600 transition",
  passwordToggle:
    "absolute right-2.5 top-1/2 -translate-y-1/2 px-2 py-1 rounded-lg text-xs font-medium text-slate-500 hover:text-slate-800 hover:bg-slate-100 focus:outline-none",
  passwordIcon: "w-5 h-5",

  formOptions: "flex items-center justify-between text-sm",
  rememberContainer: "inline-flex items-center gap-2",
  rememberCheckbox: "rounded border-slate-300",
  rememberText: "text-slate-600",
  forgotPassword: "text-blue-600 hover:underline",

  submitButton:
    "w-full inline-flex justify-center items-center px-4 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition shadow-sm disabled:opacity-60 disabled:cursor-not-allowed",

  signupContainer: "mt-6 text-center text-sm text-slate-600",
  signupLink: "text-blue-600 font-medium hover:underline",
};

export const footerStyles = {
  footer: "border-t border-slate-200 bg-white",
  container:
    "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row justify-between items-center gap-4",
  copyright: "text-sm text-slate-500 text-center sm:text-left",
  links: "flex items-center gap-6",
  link: "text-sm text-slate-600 hover:text-slate-900 transition-colors",
};
