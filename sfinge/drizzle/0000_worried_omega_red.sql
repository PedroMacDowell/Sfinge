CREATE TABLE `catalog` (
	`id` integer PRIMARY KEY NOT NULL,
	`version` integer NOT NULL,
	`data` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `managers` (
	`user_id` text PRIMARY KEY NOT NULL,
	`created` integer NOT NULL
);
