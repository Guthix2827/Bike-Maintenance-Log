CREATE TABLE `app_settings` (
	`id` integer PRIMARY KEY DEFAULT 1 NOT NULL,
	`currency` text NOT NULL,
	`onboarding_completed` integer DEFAULT false NOT NULL,
	`front_brakes_interval_m` integer NOT NULL,
	`rear_brakes_interval_m` integer NOT NULL,
	`front_wheel_interval_m` integer NOT NULL,
	`rear_wheel_interval_m` integer NOT NULL,
	`motor_interval_m` integer NOT NULL,
	`warning_percent` real NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	CONSTRAINT "settings_singleton" CHECK("app_settings"."id" = 1),
	CONSTRAINT "settings_valid_onboarding" CHECK("app_settings"."onboarding_completed" IN (0, 1)),
	CONSTRAINT "settings_positive_intervals" CHECK(
                "app_settings"."front_brakes_interval_m" > 0 AND
                "app_settings"."rear_brakes_interval_m" > 0 AND
                "app_settings"."front_wheel_interval_m" > 0 AND
                "app_settings"."rear_wheel_interval_m" > 0 AND
                "app_settings"."motor_interval_m" > 0
            ),
	CONSTRAINT "settings_valid_warning_percent" CHECK(
                "app_settings"."warning_percent" > 0 AND
                "app_settings"."warning_percent" < 100
            )
);
--> statement-breakpoint
CREATE TABLE `bicycles` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`brand` text,
	`model` text,
	`total_mileage_m` integer DEFAULT 0 NOT NULL,
	`purchased_at` text,
	`notes` text,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	CONSTRAINT "bicycles_valid_name" CHECK(length(trim("bicycles"."name")) > 0),
	CONSTRAINT "bicycles_valid_mileage" CHECK("bicycles"."total_mileage_m" >= 0)
);
--> statement-breakpoint
CREATE TABLE `components` (
	`id` text PRIMARY KEY NOT NULL,
	`bicycle_id` text NOT NULL,
	`component_type` text NOT NULL,
	`name` text NOT NULL,
	`installed_at` text,
	`installed_at_m` integer,
	`brand` text,
	`model` text,
	`notes` text,
	`voltage` real,
	`capacity_ah` real,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`bicycle_id`) REFERENCES `bicycles`(`id`) ON UPDATE no action ON DELETE cascade,
	CONSTRAINT "components_valid_type" CHECK("components"."component_type" IN (
                'front-brakes',
                'rear-brakes',
                'front-wheel',
                'rear-wheel',
                'motor',
                'battery'
            )),
	CONSTRAINT "components_valid_name" CHECK(length(trim("components"."name")) > 0),
	CONSTRAINT "components_valid_mileage" CHECK(
                "components"."installed_at_m" IS NULL OR
                "components"."installed_at_m" >= 0
            ),
	CONSTRAINT "components_valid_voltage" CHECK(
                "components"."voltage" IS NULL OR
                "components"."voltage" > 0
            ),
	CONSTRAINT "components_valid_capacity" CHECK(
                "components"."capacity_ah" IS NULL OR
                "components"."capacity_ah" > 0
            ),
	CONSTRAINT "components_battery_specs_only" CHECK(
                "components"."component_type" = 'battery' OR
                (
                    "components"."voltage" IS NULL AND
                    "components"."capacity_ah" IS NULL
                )
            )
);
--> statement-breakpoint
CREATE UNIQUE INDEX `components_bicycle_type_unique` ON `components` (`bicycle_id`,`component_type`);--> statement-breakpoint
CREATE TABLE `replacement_records` (
	`id` text PRIMARY KEY NOT NULL,
	`component_id` text NOT NULL,
	`previous_component` text NOT NULL,
	`new_component` text NOT NULL,
	`replaced_at` text NOT NULL,
	`replaced_at_m` integer NOT NULL,
	`method` text NOT NULL,
	`notes` text,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`component_id`) REFERENCES `components`(`id`) ON UPDATE no action ON DELETE cascade,
	CONSTRAINT "replacements_valid_mileage" CHECK("replacement_records"."replaced_at_m" >= 0),
	CONSTRAINT "replacements_valid_method" CHECK("replacement_records"."method" IN (
                'self',
                'professional'
            )),
	CONSTRAINT "replacements_valid_previous_json" CHECK(json_valid("replacement_records"."previous_component")),
	CONSTRAINT "replacements_valid_new_json" CHECK(json_valid("replacement_records"."new_component"))
);
--> statement-breakpoint
CREATE INDEX `replacements_component_date_idx` ON `replacement_records` (`component_id`,`replaced_at`);--> statement-breakpoint
CREATE TABLE `service_records` (
	`id` text PRIMARY KEY NOT NULL,
	`bicycle_id` text NOT NULL,
	`component_type` text NOT NULL,
	`type` text NOT NULL,
	`description` text NOT NULL,
	`serviced_at` text NOT NULL,
	`serviced_at_m` integer NOT NULL,
	`method` text NOT NULL,
	`notes` text,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`bicycle_id`) REFERENCES `bicycles`(`id`) ON UPDATE no action ON DELETE cascade,
	CONSTRAINT "services_valid_type" CHECK("service_records"."type" IN (
                'repair',
                'maintenance'
            )),
	CONSTRAINT "services_valid_component_type" CHECK("service_records"."component_type" IN (
                'front-brakes',
                'rear-brakes',
                'front-wheel',
                'rear-wheel',
                'motor',
                'battery',
                'general',
                'other'
            )),
	CONSTRAINT "services_valid_description" CHECK(length(trim("service_records"."description")) > 0),
	CONSTRAINT "services_valid_mileage" CHECK("service_records"."serviced_at_m" >= 0),
	CONSTRAINT "services_valid_method" CHECK("service_records"."method" IN (
                'self',
                'professional'
            ))
);
--> statement-breakpoint
CREATE INDEX `services_bicycle_date_idx` ON `service_records` (`bicycle_id`,`serviced_at`);--> statement-breakpoint
CREATE INDEX `services_bicycle_component_date_idx` ON `service_records` (`bicycle_id`,`component_type`,`serviced_at`);--> statement-breakpoint
CREATE TABLE `expenses` (
	`id` text PRIMARY KEY NOT NULL,
	`description` text NOT NULL,
	`category` text NOT NULL,
	`amount_minor` integer NOT NULL,
	`currency` text NOT NULL,
	`date` text NOT NULL,
	`supplier` text,
	`payment_method` text NOT NULL,
	`notes` text,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	CONSTRAINT "expenses_valid_amount" CHECK(
                "expenses"."amount_minor" > 0 AND
                "expenses"."amount_minor" <= 9007199254740991 AND
                typeof("expenses"."amount_minor") = 'integer'
            ),
	CONSTRAINT "expenses_valid_description" CHECK(length(trim("expenses"."description")) > 0),
	CONSTRAINT "expenses_valid_category" CHECK("expenses"."category" IN (
                'bicycle',
                'parts',
                'battery',
                'repair',
                'maintenance',
                'accessories',
                'other'
            )),
	CONSTRAINT "expenses_valid_payment_method" CHECK("expenses"."payment_method" IN (
                'cash',
                'card',
                'bank-transfer',
                'other',
                'unspecified'
            ))
);
--> statement-breakpoint
CREATE INDEX `expenses_date_created_idx` ON `expenses` (`date`,`created_at`);--> statement-breakpoint
CREATE TABLE `development_seeds` (
	`key` text PRIMARY KEY NOT NULL,
	`seeded_at` integer NOT NULL
);
