import { BedStatus, Language, UserRole } from './types';

export interface Translations {
  appName: string;
  appTagline: string;
  languageToggle: string;
  themeLight: string;
  themeDark: string;
  switchToLightLabel: string;
  switchToDarkLabel: string;
  showPasswordLabel: string;
  hidePasswordLabel: string;
  step1Label: string;
  step2Label: string;
  selectRoleHeading: string;
  selectRoleSubheading: string;
  nurseRoleTitle: string;
  nurseRoleDesc: string;
  nurseRoleSubline: string;
  nurseRoleAction: string;
  staffRoleTitle: string;
  staffRoleDesc: string;
  staffRoleSubline: string;
  staffRoleAction: string;
  backToRoleSelection: string;
  signInTitleNurse: string;
  signInTitleStaff: string;
  signInSubtitle: string;
  operatorIdLabel: string;
  operatorIdPlaceholder: string;
  accessCodeLabel: string;
  accessCodePlaceholder: string;
  signInButton: string;
  signingInButton: string;
  quickSignInTitle: string;
  quickSignInHint: string;
  quickSignInAction: string;
  errorInvalidCredentials: string;
  errorInactiveAccount: string;
  errorAuthDbConnection: string;
  errorRoleMismatchNurse: string;
  errorRoleMismatchStaff: string;
  errorEmptyFields: string;
  errorDataLoadFailed: string;
  errorOperationFailed: string;
  loadingHospitalData: string;
  retryButton: string;
  dismissErrorLabel: string;
  roleLabelNurse: string;
  roleLabelStaff: string;
  activeUserLabel: string;
  logOut: string;
  resetData: string;
  // Nurse Workspace
  nursePortalTitle: string;
  nurseSearchPlaceholder: string;
  departmentsTitle: string;
  allDepartments: string;
  bedsUnit: string;
  availableShort: string;
  quickStatusLabel: string;
  caseCodeLabel: string;
  unassignedCase: string;
  updatedLabel: string;
  // Statuses
  statusAll: string;
  statusAvailable: string;
  statusOccupied: string;
  statusCleaning: string;
  // Staff Dashboard
  staffDashboardTitle: string;
  totalBedsCard: string;
  availableBedsCard: string;
  occupiedBedsCard: string;
  cleaningBedsCard: string;
  occupancyBarTitle: string;
  occupancyRateLabel: string;
  searchPlaceholder: string;
  departmentFilterLabel: string;
  statusFilterLabel: string;
  bedGridTitle: string;
  showingBedsCount: string;
  noBedsMatchTitle: string;
  noBedsMatchDesc: string;
  clearFilters: string;
  // Alerts & Activity Log
  liveAlertsTitle: string;
  unreadAlertsLabel: string;
  allAlertsFilter: string;
  unreadOnlyFilter: string;
  markAsRead: string;
  markAllAsRead: string;
  readLabel: string;
  noAlertsMessage: string;
  activityLogTitle: string;
  noActivityMessage: string;
  alertCleaningTitle: string;
  alertCleaningDesc: string;
  alertHighOccupancyTitle: string;
  alertHighOccupancyDesc: string;
  alertBedAvailableTitle: string;
  alertBedAvailableDesc: string;
  transitionBy: string;
  departmentSummaryTitle: string;
  editCaseButton: string;
  saveCaseButton: string;
  cancelCaseButton: string;
  addBedsButton: string;
  addBedsModalTitle: string;
  addBedsModalSubtitle: string;
  targetDepartmentLabel: string;
  initialStatusLabel: string;
  bedQuantityLabel: string;
  initialCaseCodeLabel: string;
  initialCaseCodePlaceholder: string;
  initialCaseCodeHint: string;
  generatedCodesPreviewLabel: string;
  confirmAddBedsButton: string;
  addingBedsProgress: string;
  forecastTitle: string;
  forecastSubtitle: string;
  forecastPatternTitle: string;
  forecastDemandTitle: string;
  forecastReliabilityTitle: string;
  forecastPressureLabel: string;
  forecastPressureBalanced: string;
  forecastPressureElevated: string;
  forecastPressureHigh: string;
  forecastTopUnitsLabel: string;
  forecastEstimatedNeededLabel: string;
  forecastEstimatedNeededUnit: string;
  forecastTurnaroundSignalsLabel: string;
  forecastAdmissionsLabel: string;
  forecastCleaningQueueLabel: string;
  forecastClearancesLabel: string;
  forecastReadySurplusLabel: string;
  forecastReadyShortfallLabel: string;
  forecastConfidenceLabel: string;
  forecastConfidenceBaseline: string;
  forecastConfidenceModerate: string;
  forecastConfidenceHigh: string;
  forecastMethodNote: string;
  forecastReliabilityNoteBaseline: string;
  forecastReliabilityNoteModerate: string;
  forecastReliabilityNoteHigh: string;
  installApp: string;
  installOnIOS: string;
  iosInstallTitle: string;
  iosInstallStep1: string;
  iosInstallStep2: string;
  closeButton: string;
  offlineNotice: string;
  offlineQueuedSuffix: string;
  offlineSyncingNotice: string;
  offlineSyncedNotice: string;
}

export const TRANSLATIONS: Record<Language, Translations> = {
  en: {
    appName: 'WardPulse Bed Control',
    appTagline: 'Hospital Capacity & Ward Operations',
    languageToggle: 'العربية',
    themeLight: 'Light',
    themeDark: 'Dark',
    switchToLightLabel: 'Switch to Light theme',
    switchToDarkLabel: 'Switch to Dark theme',
    showPasswordLabel: 'Show password',
    hidePasswordLabel: 'Hide password',
    step1Label: 'Step 1 · Role Selection',
    step2Label: 'Step 2 · Authorized Sign-In',
    selectRoleHeading: 'Select operational role',
    selectRoleSubheading: 'Choose your hospital workstation portal. Access is strictly partitioned by role.',
    nurseRoleTitle: 'Nurse Workstation',
    nurseRoleDesc: 'Manage bed status across hospital departments with instant updates and clinical ward coordination.',
    nurseRoleSubline: 'Ward Availability · Status Transitions · Shift Activity Log',
    nurseRoleAction: 'Continue as Nurse',
    staffRoleTitle: 'Hospital Staff Dashboard',
    staffRoleDesc: 'Monitor hospital-wide bed capacity, search and filter clinical units, acknowledge live alerts, and review activity logs.',
    staffRoleSubline: 'Occupancy Overview · Unit Filtering · Live Operational Alerts',
    staffRoleAction: 'Continue as Hospital Staff',
    backToRoleSelection: 'Back to Role Selection',
    signInTitleNurse: 'Nurse Sign-In',
    signInTitleStaff: 'Hospital Staff Sign-In',
    signInSubtitle: 'Enter your authorized username and password to access this portal.',
    operatorIdLabel: 'Username',
    operatorIdPlaceholder: '',
    accessCodeLabel: 'Password',
    accessCodePlaceholder: '',
    signInButton: 'Sign In',
    signingInButton: 'Verifying...',
    quickSignInTitle: 'Authorized Accounts',
    quickSignInHint: 'Select an authorized username to populate the field above, then enter your password',
    quickSignInAction: 'Select',
    errorInvalidCredentials: 'Invalid username or password.',
    errorInactiveAccount: 'This account is inactive.',
    errorAuthDbConnection: 'Database connection or verification failed. Unable to sign in right now.',
    errorRoleMismatchNurse: 'This account is not authorized for this portal.',
    errorRoleMismatchStaff: 'This account is not authorized for this portal.',
    errorEmptyFields: 'Please enter username and password.',
    errorDataLoadFailed: 'Unable to load hospital data from the database. Please check the connection and retry.',
    errorOperationFailed: 'Database update failed. Your change was not saved — please check the connection and try again.',
    loadingHospitalData: 'Loading live hospital bed data from database...',
    retryButton: 'Retry',
    dismissErrorLabel: 'Dismiss',
    roleLabelNurse: 'Nurse',
    roleLabelStaff: 'Hospital Staff',
    activeUserLabel: 'Active Operator',
    logOut: 'Log out',
    resetData: 'Restore Baseline',
    nursePortalTitle: 'Ward Bed Status Control',
    nurseSearchPlaceholder: 'Search by bed or case code...',
    departmentsTitle: 'Departments',
    allDepartments: 'All 12 Departments',
    bedsUnit: 'beds',
    availableShort: 'avail',
    quickStatusLabel: 'Set status',
    caseCodeLabel: 'Case',
    unassignedCase: 'Unassigned',
    updatedLabel: 'Updated',
    statusAll: 'All Statuses',
    statusAvailable: 'Available',
    statusOccupied: 'Occupied',
    statusCleaning: 'Cleaning Required',
    staffDashboardTitle: 'Hospital Bed Operations Dashboard',
    totalBedsCard: 'Total Capacity',
    availableBedsCard: 'Available Beds',
    occupiedBedsCard: 'Occupied Beds',
    cleaningBedsCard: 'Cleaning Required',
    occupancyBarTitle: 'Hospital Occupancy Overview',
    occupancyRateLabel: 'Occupied Capacity',
    searchPlaceholder: 'Search by bed or case code...',
    departmentFilterLabel: 'Department',
    statusFilterLabel: 'Status',
    bedGridTitle: 'Hospital Bed Grid',
    showingBedsCount: 'Showing',
    noBedsMatchTitle: 'No matching beds found',
    noBedsMatchDesc: 'Adjust your search query or clear the active department and status filters.',
    clearFilters: 'Clear filters',
    liveAlertsTitle: 'Live Alerts',
    unreadAlertsLabel: 'unread',
    allAlertsFilter: 'All',
    unreadOnlyFilter: 'Unread',
    markAsRead: 'Mark as read',
    markAllAsRead: 'Mark all as read',
    readLabel: 'Acknowledged',
    noAlertsMessage: 'No active alerts in this view.',
    activityLogTitle: 'Activity Log',
    noActivityMessage: 'No bed status transitions recorded yet.',
    alertCleaningTitle: 'Cleaning turnover required',
    alertCleaningDesc: 'flagged for sanitation before next admission.',
    alertHighOccupancyTitle: 'High department occupancy',
    alertHighOccupancyDesc: 'reached elevated bed utilization.',
    alertBedAvailableTitle: 'Bed cleared and available',
    alertBedAvailableDesc: 'is now ready for patient placement.',
    transitionBy: 'by',
    departmentSummaryTitle: 'Department Capacity',
    editCaseButton: 'Edit case',
    saveCaseButton: 'Save',
    cancelCaseButton: 'Cancel',
    addBedsButton: 'Add Beds',
    addBedsModalTitle: 'Add New Beds',
    addBedsModalSubtitle: 'Create one or more anonymous beds with sequential bed codes.',
    targetDepartmentLabel: 'Target Department',
    initialStatusLabel: 'Initial Status',
    bedQuantityLabel: 'Quantity',
    initialCaseCodeLabel: 'Initial Case Code (Optional)',
    initialCaseCodePlaceholder: 'e.g. CASE-201',
    initialCaseCodeHint: 'Leave blank to auto-assign sequential CASE-XXX codes.',
    generatedCodesPreviewLabel: 'Sequential Bed Codes',
    confirmAddBedsButton: 'Confirm & Add',
    addingBedsProgress: 'Adding...',
    forecastTitle: 'Bed Usage Analysis & Forecast',
    forecastSubtitle: 'Statistical capacity summary and short-term shift demand estimate from recorded beds and activity logs',
    forecastPatternTitle: 'Bed-Use Pattern Summary',
    forecastDemandTitle: 'Short-Term Bed Demand Forecast',
    forecastReliabilityTitle: 'How It Works & Reliability',
    forecastPressureLabel: 'System Pressure',
    forecastPressureBalanced: 'Balanced',
    forecastPressureElevated: 'Elevated',
    forecastPressureHigh: 'High Pressure',
    forecastTopUnitsLabel: 'Highest-Load Units',
    forecastEstimatedNeededLabel: 'Estimated Beds Needed Next',
    forecastEstimatedNeededUnit: 'beds (next shift window)',
    forecastTurnaroundSignalsLabel: 'Recorded Activity Signals',
    forecastAdmissionsLabel: 'Admissions',
    forecastCleaningQueueLabel: 'Sanitation',
    forecastClearancesLabel: 'Cleared',
    forecastReadySurplusLabel: 'Ready bed buffer covers projected demand (+{count} spare)',
    forecastReadyShortfallLabel: 'Projected demand exceeds ready beds by {count} (cleaning recovery: {cleaning})',
    forecastConfidenceLabel: 'Confidence',
    forecastConfidenceBaseline: 'Baseline (Low Activity Volume)',
    forecastConfidenceModerate: 'Moderate',
    forecastConfidenceHigh: 'High',
    forecastMethodNote: 'Calculated deterministically from current occupied load (10% turnover factor), departments at or above 80% active load, and net admission-versus-clearance trend in activity logs.',
    forecastReliabilityNoteBaseline: 'Fewer than 4 activity transitions are recorded; estimate relies primarily on current bed occupancy distribution until more ward updates accumulate.',
    forecastReliabilityNoteModerate: 'Based on current bed states and 4–11 recorded activity events; suitable for short-term shift planning alongside charge nurse judgment.',
    forecastReliabilityNoteHigh: 'Backed by 12+ recorded activity transitions and live department occupancy; reflects short-term operational momentum rather than clinical acuity.',
    installApp: 'Install App',
    installOnIOS: 'Install App',
    iosInstallTitle: 'Install WardPulse on iPhone / iPad',
    iosInstallStep1: 'Tap the Share button in the Safari toolbar.',
    iosInstallStep2: 'Scroll down and tap "Add to Home Screen".',
    closeButton: 'Close',
    offlineNotice: 'Offline Mode - changes saved locally',
    offlineQueuedSuffix: '{count} queued',
    offlineSyncingNotice: 'Reconnected — syncing {count} saved update(s) to Supabase...',
    offlineSyncedNotice: 'Synced {count} offline update(s) to Supabase',
  },
  ar: {
    appName: 'نبض الأجنحة لإدارة الأسرة',
    appTagline: 'مراقبة السعة الاستيعابية وعمليات الأجنحة',
    languageToggle: 'English',
    themeLight: 'فاتح',
    themeDark: 'داكن',
    switchToLightLabel: 'التبديل إلى المظهر الفاتح',
    switchToDarkLabel: 'التبديل إلى المظهر الداكن',
    showPasswordLabel: 'إظهار كلمة المرور',
    hidePasswordLabel: 'إخفاء كلمة المرور',
    step1Label: 'الخطوة ١ · اختيار الدور',
    step2Label: 'الخطوة ٢ · تسجيل الدخول المعتمد',
    selectRoleHeading: 'اختر الدور التشغيلي',
    selectRoleSubheading: 'حدد بوابة العمل الخاصة بك داخل المستشفى. الصلاحيات مفصولة بشكل صارم حسب الدور.',
    nurseRoleTitle: 'محطة التمريض',
    nurseRoleDesc: 'إدارة حالة الأسرة عبر الأقسام الطبية بتحديث فوري للحالة وتنسيق العمل داخل الأجنحة.',
    nurseRoleSubline: 'توافر الأجنحة · تحديث الحالة · سجل نشاط المناوبة',
    nurseRoleAction: 'المتابعة بصفة ممرض',
    staffRoleTitle: 'لوحة تحكم موظفي المستشفى',
    staffRoleDesc: 'متابعة السعة الاستيعابية للمستشفى، البحث وتصفية الأقسام السريرية، إدارة التنبيهات المباشرة، ومراجعة سجل النشاط.',
    staffRoleSubline: 'مؤشر الإشغال · تصفية الأقسام · التنبيهات التشغيلية المباشرة',
    staffRoleAction: 'المتابعة بصفة موظف مستشفى',
    backToRoleSelection: 'العودة إلى اختيار الدور',
    signInTitleNurse: 'تسجيل دخول التمريض',
    signInTitleStaff: 'تسجيل دخول موظفي المستشفى',
    signInSubtitle: 'أدخل اسم المستخدم وكلمة المرور المعتمدة للدخول إلى هذه البوابة.',
    operatorIdLabel: 'اسم المستخدم',
    operatorIdPlaceholder: '',
    accessCodeLabel: 'كلمة المرور',
    accessCodePlaceholder: '',
    signInButton: 'تسجيل الدخول',
    signingInButton: 'جاري التحقق...',
    quickSignInTitle: 'الحسابات المعتمدة',
    quickSignInHint: 'اختر حساباً لتعبئة اسم المستخدم أعلاه، ثم أدخل كلمة المرور',
    quickSignInAction: 'اختيار',
    errorInvalidCredentials: 'اسم المستخدم أو كلمة المرور غير صحيحة',
    errorInactiveAccount: 'هذا الحساب غير مفعل',
    errorAuthDbConnection: 'تعذّر الاتصال بقاعدة البيانات أو التحقق من الحساب. لا يمكن تسجيل الدخول حالياً.',
    errorRoleMismatchNurse: 'هذا الحساب غير مصرح له بالدخول إلى هذه البوابة',
    errorRoleMismatchStaff: 'هذا الحساب غير مصرح له بالدخول إلى هذه البوابة',
    errorEmptyFields: 'يرجى إدخال اسم المستخدم وكلمة المرور',
    errorDataLoadFailed: 'تعذّر تحميل بيانات المستشفى من قاعدة البيانات. يرجى التحقق من الاتصال وإعادة المحاولة.',
    errorOperationFailed: 'تعذّر حفظ التحديث في قاعدة البيانات. لم يتم اعتماد التغيير، يرجى المحاولة مرة أخرى.',
    loadingHospitalData: 'جاري تحميل بيانات الأسرة المباشرة من قاعدة البيانات...',
    retryButton: 'إعادة المحاولة',
    dismissErrorLabel: 'إغلاق',
    roleLabelNurse: 'تمريض',
    roleLabelStaff: 'موظف مستشفى',
    activeUserLabel: 'المشغّل النشط',
    logOut: 'تسجيل الخروج',
    resetData: 'استعادة الحالة الأساسية',
    nursePortalTitle: 'تحديث حالة أسرة الأقسام',
    nurseSearchPlaceholder: 'ابحث برقم السرير أو رمز الحالة...',
    departmentsTitle: 'الأقسام الطبية',
    allDepartments: 'جميع الأقسام (١٢)',
    bedsUnit: 'سرير',
    availableShort: 'متاح',
    quickStatusLabel: 'تعيين الحالة',
    caseCodeLabel: 'الحالة',
    unassignedCase: 'غير مخصص',
    updatedLabel: 'التحديث',
    statusAll: 'كل الحالات',
    statusAvailable: 'متاح',
    statusOccupied: 'مشغول',
    statusCleaning: 'يتطلب تعقيماً',
    staffDashboardTitle: 'لوحة مراقبة أسرة المستشفى',
    totalBedsCard: 'إجمالي السعة',
    availableBedsCard: 'الأسرة المتاحة',
    occupiedBedsCard: 'الأسرة المشغولة',
    cleaningBedsCard: 'تتطلب تعقيماً',
    occupancyBarTitle: 'مؤشر الإشغال العام للمستشفى',
    occupancyRateLabel: 'نسبة الإشغال',
    searchPlaceholder: 'ابحث برقم السرير أو رمز الحالة...',
    departmentFilterLabel: 'القسم',
    statusFilterLabel: 'الحالة',
    bedGridTitle: 'شبكة أسرة المستشفى',
    showingBedsCount: 'عرض',
    noBedsMatchTitle: 'لا توجد أسرة مطابقة',
    noBedsMatchDesc: 'عدّل عبارة البحث أو امسح عوامل التصفية الحالية للأقسام والحالات.',
    clearFilters: 'مسح التصفية',
    liveAlertsTitle: 'التنبيهات المباشرة',
    unreadAlertsLabel: 'غير مقروء',
    allAlertsFilter: 'الكل',
    unreadOnlyFilter: 'غير المقروءة',
    markAsRead: 'تحديد كمقروء',
    markAllAsRead: 'تحديد الكل كمقروء',
    readLabel: 'تمت القراءة',
    noAlertsMessage: 'لا توجد تنبيهات في هذا العرض.',
    activityLogTitle: 'سجل النشاط',
    noActivityMessage: 'لم يتم تسجيل تغييرات في حالة الأسرة بعد.',
    alertCleaningTitle: 'مطلوب تعقيم وتجهيز',
    alertCleaningDesc: 'يحتاج إلى تعقيم وتنظيف قبل استقبال حالة جديدة.',
    alertHighOccupancyTitle: 'ارتفاع نسبة الإشغال بالقسم',
    alertHighOccupancyDesc: 'وصل إلى مستوى مرتفع من إشغال الأسرة.',
    alertBedAvailableTitle: 'سرير جاهز ومتاح',
    alertBedAvailableDesc: 'أصبح جاهزاً لاستقبال حالة جديدة.',
    transitionBy: 'بواسطة',
    departmentSummaryTitle: 'سعة الأقسام',
    editCaseButton: 'تعديل الحالة',
    saveCaseButton: 'حفظ',
    cancelCaseButton: 'إلغاء',
    addBedsButton: 'إضافة أسرة',
    addBedsModalTitle: 'إضافة أسرة جديدة',
    addBedsModalSubtitle: 'إنشاء سرير واحد أو أكثر بأرقام تسلسلية تلقائية.',
    targetDepartmentLabel: 'القسم المستهدف',
    initialStatusLabel: 'الحالة الأولية',
    bedQuantityLabel: 'العدد',
    initialCaseCodeLabel: 'رمز الحالة الأولي (اختياري)',
    initialCaseCodePlaceholder: 'مثال: CASE-201',
    initialCaseCodeHint: 'اتركه فارغاً لتعيين رموز CASE-XXX تلقائياً.',
    generatedCodesPreviewLabel: 'رموز الأسرة المتسلسلة',
    confirmAddBedsButton: 'تأكيد وإضافة',
    addingBedsProgress: 'جاري الإضافة...',
    forecastTitle: 'تحليل وتوقع استخدام الأسرة',
    forecastSubtitle: 'ملخص إحصائي لنمط التشغيل وتقدير الطلب قصير المدى استناداً إلى حالات الأسرة وسجل النشاط المسجل',
    forecastPatternTitle: 'ملخص نمط استخدام الأسرة',
    forecastDemandTitle: 'توقع الطلب قصير المدى على الأسرة',
    forecastReliabilityTitle: 'آلية الحساب والموثوقية',
    forecastPressureLabel: 'ضغط السعة العام',
    forecastPressureBalanced: 'مستقر',
    forecastPressureElevated: 'متوسط الارتفاع',
    forecastPressureHigh: 'ضغط مرتفع',
    forecastTopUnitsLabel: 'الأقسام الأعلى إشغالاً',
    forecastEstimatedNeededLabel: 'الأسرة المتوقع الحاجة إليها قريباً',
    forecastEstimatedNeededUnit: 'سرير (خلال المناوبة القادمة)',
    forecastTurnaroundSignalsLabel: 'مؤشرات النشاط المسجلة',
    forecastAdmissionsLabel: 'إشغال جديد',
    forecastCleaningQueueLabel: 'تعقيم',
    forecastClearancesLabel: 'إتاحة',
    forecastReadySurplusLabel: 'الأسرة المتاحة تغطي الطلب المتوقع (فائض +{count} سرير)',
    forecastReadyShortfallLabel: 'الطلب المتوقع يتجاوز المتاح بـ {count} سرير (قابل للاسترداد بالتعقيم: {cleaning})',
    forecastConfidenceLabel: 'مستوى الثقة',
    forecastConfidenceBaseline: 'أساسي (حجم نشاط محدود)',
    forecastConfidenceModerate: 'متوسط',
    forecastConfidenceHigh: 'مرتفع',
    forecastMethodNote: 'يُحتسب بشكل إحصائي شفاف من نسبة الإشغال الحالية (معامل دوران ١٠٪)، والأقسام التي تتجاوز ٨٠٪ من طاقتها، وصافي الفارق بين حالات الدخول والإتاحة في سجل النشاط.',
    forecastReliabilityNoteBaseline: 'عدد الحركات المسجلة أقل من ٤؛ يعتمد التقدير أساساً على توزيع الأسرة الحالي إلى أن تتراكم تحديثات أكثر في سجل النشاط.',
    forecastReliabilityNoteModerate: 'يستند إلى حالة الأسرة الحالية مع ٤–١١ حركة مسجلة؛ مناسب للتخطيط التشغيلي للمناوبة القادمة مع مراجعة مسؤولي الأجنحة.',
    forecastReliabilityNoteHigh: 'مدعوم بأكثر من ١٢ حركة نشاط مسجلة وإشغال الأقسام الفعلي؛ يعكس وتيرة التشغيل قصيرة المدى ولا يغني عن التقدير السريري.',
    installApp: 'تثبيت التطبيق',
    installOnIOS: 'تثبيت التطبيق',
    iosInstallTitle: 'تثبيت نبض الأجنحة على iPhone / iPad',
    iosInstallStep1: 'اضغط على زر المشاركة (Share) في شريط Safari.',
    iosInstallStep2: 'مرر للأسفل واضغط على "إضافة إلى الشاشة الرئيسية".',
    closeButton: 'إغلاق',
    offlineNotice: 'وضع عدم الاتصال - يتم الحفظ محلياً',
    offlineQueuedSuffix: '{count} بانتظار المزامنة',
    offlineSyncingNotice: 'تمت استعادة الاتصال — جاري مزامنة {count} تحديث(ات) مع قاعدة البيانات...',
    offlineSyncedNotice: 'تمت مزامنة {count} تحديث(ات) بنجاح',
  },
};

export function getStatusLabel(status: BedStatus, lang: Language): string {
  const dict = TRANSLATIONS[lang];
  switch (status) {
    case 'available':
      return dict.statusAvailable;
    case 'occupied':
      return dict.statusOccupied;
    case 'cleaning':
      return dict.statusCleaning;
  }
}

export function getRoleLabel(role: UserRole, lang: Language): string {
  return role === 'nurse' ? TRANSLATIONS[lang].roleLabelNurse : TRANSLATIONS[lang].roleLabelStaff;
}
