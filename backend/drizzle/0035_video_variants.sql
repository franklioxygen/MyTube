CREATE TABLE `video_variants` (
	`id` text PRIMARY KEY NOT NULL,
	`video_id` text NOT NULL,
	`height` integer NOT NULL,
	`width` integer NOT NULL,
	`video_codec` text,
	`container` text NOT NULL,
	`file_name` text NOT NULL,
	`file_size` integer NOT NULL,
	`duration_seconds` real,
	`source_fingerprint` text NOT NULL,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`video_id`) REFERENCES `videos`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `video_variants_video_height_uidx` ON `video_variants` (`video_id`,`height`);