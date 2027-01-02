CREATE TABLE `video_sources` (
	`id` text PRIMARY KEY NOT NULL,
	`video_id` text NOT NULL,
	`file_name` text NOT NULL,
	`original_name` text NOT NULL,
	`content_hash` text NOT NULL,
	`file_size` integer NOT NULL,
	`width` integer NOT NULL,
	`height` integer NOT NULL,
	`video_codec` text,
	`container` text NOT NULL,
	`duration_seconds` real,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`video_id`) REFERENCES `videos`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `video_sources_video_hash_uidx` ON `video_sources` (`video_id`,`content_hash`);