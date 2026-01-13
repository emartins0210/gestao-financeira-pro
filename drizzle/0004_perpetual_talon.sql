CREATE TABLE `spendingAlerts` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`goalId` int NOT NULL,
	`category` varchar(100) NOT NULL,
	`percentageReached` int NOT NULL,
	`currentSpent` decimal(12,2) NOT NULL,
	`monthlyLimit` decimal(12,2) NOT NULL,
	`alertType` enum('warning','critical') NOT NULL,
	`sentVia` enum('email','whatsapp','both') NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `spendingAlerts_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `spendingGoals` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`category` varchar(100) NOT NULL,
	`monthlyLimit` decimal(12,2) NOT NULL,
	`currentMonth` int NOT NULL,
	`currentYear` int NOT NULL,
	`currentSpent` decimal(12,2) NOT NULL DEFAULT '0',
	`alertThreshold` int NOT NULL DEFAULT 80,
	`lastAlertSent` timestamp,
	`status` enum('active','paused','inactive') NOT NULL DEFAULT 'active',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `spendingGoals_id` PRIMARY KEY(`id`)
);
