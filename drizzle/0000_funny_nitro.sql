CREATE TABLE `activities` (
	`id` text PRIMARY KEY NOT NULL,
	`lead` text NOT NULL,
	`actor` text NOT NULL,
	`created` text NOT NULL,
	`detail` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `leads` (
	`id` text PRIMARY KEY NOT NULL,
	`key` text NOT NULL,
	`fingerprint` text NOT NULL,
	`created` text NOT NULL,
	`data` text NOT NULL,
	`status` text NOT NULL,
	`assignee` text
);
--> statement-breakpoint
CREATE UNIQUE INDEX `leads_key_unique` ON `leads` (`key`);--> statement-breakpoint
CREATE TABLE `outbox` (
	`id` text PRIMARY KEY NOT NULL,
	`lead` text NOT NULL,
	`type` text NOT NULL,
	`created` text NOT NULL,
	`attempts` integer NOT NULL,
	`state` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `outbox_lead_unique` ON `outbox` (`lead`);--> statement-breakpoint
CREATE TABLE `revisions` (
	`id` text PRIMARY KEY NOT NULL,
	`data` text NOT NULL,
	`actor` text NOT NULL,
	`created` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `settings` (
	`id` text PRIMARY KEY NOT NULL,
	`value` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `staff` (
	`id` text PRIMARY KEY NOT NULL,
	`role` text NOT NULL
);
