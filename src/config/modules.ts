export type ModuleKey = 
  | "dashboard" 
  | "work_orders" 
  | "planner" 
  | "requests" 
  | "assets" 
  | "maintenance"
  | "inventory"
  | "checklists" 
  | "reports" 
  | "team" 
  | "activity" 
  | "workspace";

export type ModuleDefinition = {
  key: ModuleKey;
  label: string;
  enabled: boolean;
  viewPermission: string;
  managePermission: string | null;
};

export const MODULE_REGISTRY: Record<ModuleKey, ModuleDefinition> = {
  dashboard: {
    key: "dashboard",
    label: "Dashboard",
    enabled: true,
    viewPermission: "dashboard.view",
    managePermission: null,
  },

  work_orders: {
    key: "work_orders",
    label: "Work Orders",
    enabled: true,
    viewPermission: "work_orders.view",
    managePermission: "work_orders.manage",
  },

  planner: {
    key: "planner",
    label: "Planner",
    enabled: true,
    viewPermission: "planner.view",
    managePermission: "planner.manage",
  },

  requests: {
    key: "requests",
    label: "Requests",
    enabled: true,
    viewPermission: "requests.view",
    managePermission: "requests.manage",
  },

  assets: {
    key: "assets",
    label: "Assets",
    enabled: true,
    viewPermission: "assets.view",
    managePermission: "assets.manage",
  },

  maintenance: {
    key: "maintenance",
    label: "Maintenance",
    enabled: true,
    viewPermission: "maintenance.view",
    managePermission: "maintenance.manage",
  },

  inventory: {
    key: "inventory",
    label: "Inventory",
    enabled: true,
    viewPermission: "inventory.view",
    managePermission: "inventory.manage",
  },

  checklists: {
    key: "checklists",
    label: "Checklists",
    enabled: false,
    viewPermission: "checklists.view",
    managePermission: "checklists.manage",
  },

  reports: {
    key: "reports",
    label: "Reports",
    enabled: true,
    viewPermission: "reports.view",
    managePermission: "reports.manage",
  },

  team: {
    key: "team",
    label: "Team",
    enabled: true,
    viewPermission: "team.view",
    managePermission: "team.manage",
  },

  activity: {
    key: "activity",
    label: "Activity",
    enabled: true,
    viewPermission: "activity.view",
    managePermission: null,
  },

  workspace: {
    key: "workspace",
    label: "Workspace",
    enabled: true,
    viewPermission: "workspace.view",
    managePermission: "workspace.manage",
  },
} as const;

export const ROLE_PERMISSION_TEMPLATES = {
  OWNER: [
    "dashboard.view",
    "work_orders.view",
    "work_orders.manage",
    "planner.view",
    "planner.manage",
    "requests.view",
    "requests.manage",
    "assets.view",
    "assets.manage",
    "maintenance.view",
    "maintenance.manage",
    "inventory.view",
    "inventory.manage",
    "reports.view",
    "reports.manage",
    "team.view",
    "team.manage",
    "activity.view",
    "workspace.view",
    "workspace.manage",
  ],
  ADMIN: [
    "dashboard.view",
    "work_orders.view",
    "work_orders.manage",
    "planner.view",
    "planner.manage",
    "requests.view",
    "requests.manage",
    "assets.view",
    "assets.manage",
    "maintenance.view",
    "maintenance.manage",
    "inventory.view",
    "inventory.manage",
    "reports.view",
    "reports.manage",
    "team.view",
    "team.manage",
    "activity.view",
    "workspace.view",
    "workspace.manage",
  ],
  MANAGER: [
    "dashboard.view",
    "work_orders.view",
    "work_orders.manage",
    "planner.view",
    "planner.manage",
    "requests.view",
    "requests.manage",
    "assets.view",
    "assets.manage",
    "maintenance.view",
    "maintenance.manage",
    "inventory.view",
    "inventory.manage",
    "reports.view",
    "reports.manage",
    "team.view",
    "activity.view",
  ],
  TECHNICIAN: [
    "dashboard.view",
    "work_orders.view",
    "work_orders.manage",
    "planner.view",
    "requests.view",
    "assets.view",
    "maintenance.view",
    "inventory.view",
    "activity.view",
  ],
  REQUESTER: [
    "dashboard.view",
    "requests.view",
  ],
} as const;
