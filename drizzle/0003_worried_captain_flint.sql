CREATE TABLE `financialGoals` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`name` varchar(100) NOT NULL,
	`description` text,
	`type` enum('savings','debt_reduction','income_increase','expense_reduction','investment') NOT NULL,
	`targetAmount` decimal(12,2) NOT NULL,
	`currentAmount` decimal(12,2) NOT NULL DEFAULT '0',
	`category` varchar(100),
	`startDate` timestamp NOT NULL,
	`targetDate` timestamp NOT NULL,
	`priority` enum('low','medium','high') NOT NULL DEFAULT 'medium',
	`status` enum('active','completed','abandoned') NOT NULL DEFAULT 'active',
	`notifyOnMilestone` boolean DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `financialGoals_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `goalProgress` (
	`id` int AUTO_INCREMENT NOT NULL,
	`goalId` int NOT NULL,
	`userId` int NOT NULL,
	`previousAmount` decimal(12,2) NOT NULL,
	`newAmount` decimal(12,2) NOT NULL,
	`changeAmount` decimal(12,2) NOT NULL,
	`note` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `goalProgress_id` PRIMARY KEY(`id`)
);
