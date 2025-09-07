export const Permissions = {
	ProductosRead: "productos:read",
	ProductosCreate: "productos:create",
	ProductosUpdate: "productos:update",
	ProductosDelete: "productos:delete",
	CategoriasRead: "categorias:read",
	CategoriasCreate: "categorias:create",
	UnidadesRead: "unidades:read",
	UnidadesCreate: "unidades:create",
	BarcodesCreate: "barcodes:create",

	ClientesRead: "clientes:read",
	ClientesCreate: "clientes:create",
	ClientesUpdate: "clientes:update",
	ClientesDelete: "clientes:delete",

	VentasCreate: "ventas:create",
	VentasList: "ventas:list",
	VentasTicket: "ventas:ticket",

	TurnosList: "turnos:list",
	TurnosClose: "turnos:close",

	LogsList: "logs:list",

	UsersList: "users:list",
	UsersManage: "users:manage",

	SettingsRead: "settings:read",
	SettingsUpdate: "settings:update",

	WarehousesRead: "warehouses:read",
	WarehousesCreate: "warehouses:create",
	WarehousesUpdate: "warehouses:update",
	WarehousesDelete: "warehouses:delete",
	WarehousesTransfer: "warehouses:transfer",
	StockAdjust: "stock:adjust",

	ProductsLabel: "products:label",
} as const;

export type Permission = typeof Permissions[keyof typeof Permissions];

export const ROLE_PERMISSIONS: Record<string, Permission[]> = {
	ADMIN: Object.values(Permissions),
	SUPERVISOR: [
		Permissions.ProductosRead, Permissions.ProductosCreate, Permissions.ProductosUpdate,
		Permissions.CategoriasRead, Permissions.CategoriasCreate,
		Permissions.UnidadesRead, Permissions.UnidadesCreate,
		Permissions.BarcodesCreate,
		Permissions.ClientesRead, Permissions.ClientesCreate, Permissions.ClientesUpdate,
		Permissions.VentasCreate, Permissions.VentasList, Permissions.VentasTicket,
		Permissions.TurnosList, Permissions.TurnosClose,
		Permissions.LogsList,
		Permissions.SettingsRead,
		Permissions.WarehousesRead, Permissions.WarehousesCreate, Permissions.WarehousesUpdate, Permissions.WarehousesTransfer,
		Permissions.ProductsLabel,
	],
	VENDEDOR: [
		Permissions.ProductosRead,
		Permissions.ClientesRead, Permissions.ClientesCreate,
		Permissions.VentasCreate, Permissions.VentasTicket,
		Permissions.TurnosList,
		Permissions.ProductsLabel,
	],
};
