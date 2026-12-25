ALTER TABLE `wish` ADD `cost_minor` integer;--> statement-breakpoint
ALTER TABLE `wish` ADD `cost_currency` text DEFAULT 'GBP' NOT NULL;--> statement-breakpoint
-- Converts typed Costs that are plain amounts, such as `£45`, `$1,200.50` or `45`.
WITH `typed` AS (
	SELECT
		`id`,
		CASE substr(`cost`, 1, 1) WHEN '$' THEN 'USD' WHEN '€' THEN 'EUR' ELSE 'GBP' END AS `currency`,
		CASE WHEN substr(`cost`, 1, 1) IN ('£', '$', '€') THEN ltrim(substr(`cost`, 2)) ELSE `cost` END AS `amount`
	FROM `wish`
	WHERE `cost` IS NOT NULL
), `split` AS (
	SELECT
		`id`,
		`currency`,
		`amount`,
		CASE
			WHEN `amount` GLOB '*.[0-9]' THEN substr(`amount`, 1, length(`amount`) - 2)
			WHEN `amount` GLOB '*.[0-9][0-9]' THEN substr(`amount`, 1, length(`amount`) - 3)
			ELSE `amount`
		END AS `whole`
	FROM `typed`
)
UPDATE `wish`
SET
	`cost_minor` = CAST(round(CAST(replace(`split`.`amount`, ',', '') AS real) * 100) AS integer),
	`cost_currency` = `split`.`currency`
FROM `split`
WHERE `wish`.`id` = `split`.`id`
	AND (
		(`split`.`whole` <> '' AND `split`.`whole` NOT GLOB '*[^0-9]*' AND length(`split`.`whole`) <= 7)
		OR `split`.`whole` GLOB '[0-9],[0-9][0-9][0-9]'
		OR `split`.`whole` GLOB '[0-9][0-9],[0-9][0-9][0-9]'
		OR `split`.`whole` GLOB '[0-9][0-9][0-9],[0-9][0-9][0-9]'
		OR `split`.`whole` GLOB '[0-9],[0-9][0-9][0-9],[0-9][0-9][0-9]'
	);--> statement-breakpoint
-- Anything else, such as "about £30", is kept in Notes.
UPDATE `wish`
SET `notes` = CASE WHEN coalesce(`notes`, '') = '' THEN 'Cost: ' || `cost` ELSE `notes` || '; Cost: ' || `cost` END
WHERE `cost` <> '' AND `cost_minor` IS NULL;
