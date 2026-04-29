import { z } from "zod";

export const permissionKeySchema = z.enum([
	"restaurants:create",
	"system:view_all_restaurants",
	"system:manage_users",
	"system:purge",
	"restaurant:view",
	"restaurant:update",
	"restaurant:archive",
	"restaurant:purge",
	"members:view",
	"members:create",
	"members:update",
	"members:remove",
	"vouchers:view",
	"vouchers:create",
	"vouchers:update",
	"vouchers:archive",
	"vouchers:purge",
	"vouchers:distribute",
	"vouchers:redeem",
	"voucher_batches:resend",
	"customers:view",
	"customers:create",
	"customers:update",
	"customers:archive",
	"customers:purge",
	"sections:view",
	"sections:create",
	"sections:update",
	"sections:delete",
	"tables:view",
	"tables:create",
	"tables:update",
	"tables:delete",
	"reservations:view",
	"reservations:create",
	"reservations:update",
	"reservations:cancel",
	"reservations:configure",
	"recommendations:view",
	"recommendations:create",
	"recommendations:update",
	"recommendations:delete",
	"recommendations:reorder",
	"webhook_integrations:view",
	"webhook_integrations:update",
	"restaurant:transfer_ownership",
	"custom_labels:view",
	"custom_labels:manage",
	"feature_toggles:view",
	"feature_toggles:manage",
	"pos_integration:view",
	"pos_integration:update",
	"pos_integration:sync",
	"pos_integration:unsync",
	"pos_integration:webhook_redeem_vouchers",
	"feature:table_reservation",
	"feature:pos_system_integration",
	"feature:surprise_mechanics",
]);

export const restaurantPermissionRoleSchema = z.enum([
	"owner",
	"admin",
	"member",
]);

export const restaurantPermissionEntrySchema = z.object({
	role: restaurantPermissionRoleSchema.nullable(),
	permissions: z.array(permissionKeySchema),
	manageable_roles: z.array(restaurantPermissionRoleSchema),
	assignable_roles: z.array(restaurantPermissionRoleSchema),
});

export const permissionsSchema = z.object({
	system: z.object({
		permissions: z.array(permissionKeySchema),
	}),
	restaurants: z.record(z.string(), restaurantPermissionEntrySchema),
});

export const emptyPermissions: Permissions = {
	system: {
		permissions: [],
	},
	restaurants: {},
};

export type PermissionKey = z.infer<typeof permissionKeySchema>;
export type RestaurantPermissionRole = z.infer<
	typeof restaurantPermissionRoleSchema
>;
export type RestaurantPermissionEntry = z.infer<
	typeof restaurantPermissionEntrySchema
>;
export type Permissions = z.infer<typeof permissionsSchema>;
