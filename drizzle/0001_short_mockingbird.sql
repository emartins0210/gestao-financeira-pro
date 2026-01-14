CREATE TABLE `affiliateClicks` (
	`id` int AUTO_INCREMENT NOT NULL,
	`affiliateId` int NOT NULL,
	`cookieId` varchar(100) NOT NULL,
	`ipAddress` varchar(45),
	`userAgent` text,
	`referrer` text,
	`expiresAt` timestamp NOT NULL,
	`convertedToSale` boolean DEFAULT false,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `affiliateClicks_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `affiliateSales` (
	`id` int AUTO_INCREMENT NOT NULL,
	`affiliateId` int NOT NULL,
	`masterAffiliateId` int,
	`clickId` int,
	`saleAmount` decimal(12,2) NOT NULL,
	`affiliateCommission` decimal(12,2) NOT NULL,
	`masterCommission` decimal(12,2) DEFAULT '0',
	`cupomCode` varchar(50),
	`status` enum('pending','approved','rejected','paid') NOT NULL DEFAULT 'pending',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `affiliateSales_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `affiliates` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`masterAffiliateId` int,
	`commissionRate` decimal(5,2) NOT NULL,
	`affiliateCode` varchar(50) NOT NULL,
	`status` enum('active','inactive','suspended') NOT NULL DEFAULT 'active',
	`totalClicks` int DEFAULT 0,
	`totalSales` decimal(12,2) DEFAULT '0',
	`totalCommission` decimal(12,2) DEFAULT '0',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `affiliates_id` PRIMARY KEY(`id`),
	CONSTRAINT `affiliates_affiliateCode_unique` UNIQUE(`affiliateCode`)
);
--> statement-breakpoint
CREATE TABLE `coupons` (
	`id` int AUTO_INCREMENT NOT NULL,
	`affiliateId` int NOT NULL,
	`code` varchar(50) NOT NULL,
	`discountPercentage` decimal(5,2) NOT NULL,
	`maxUses` int,
	`currentUses` int DEFAULT 0,
	`expiresAt` timestamp,
	`status` enum('active','inactive','expired') NOT NULL DEFAULT 'active',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `coupons_id` PRIMARY KEY(`id`),
	CONSTRAINT `coupons_code_unique` UNIQUE(`code`)
);
--> statement-breakpoint
CREATE TABLE `debts` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`creditor` varchar(255) NOT NULL,
	`originalAmount` decimal(12,2) NOT NULL,
	`remainingAmount` decimal(12,2) NOT NULL,
	`interestRate` decimal(5,2) DEFAULT '0',
	`dueDate` timestamp NOT NULL,
	`status` enum('active','paid','overdue','negotiating') NOT NULL DEFAULT 'active',
	`installments` int DEFAULT 1,
	`paidInstallments` int DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `debts_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `masterAffiliates` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`region` varchar(100) NOT NULL,
	`overridingCommissionRate` decimal(5,2) NOT NULL,
	`teamSize` int DEFAULT 0,
	`totalTeamSales` decimal(12,2) DEFAULT '0',
	`totalOverridingCommission` decimal(12,2) DEFAULT '0',
	`status` enum('active','inactive','suspended') NOT NULL DEFAULT 'active',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `masterAffiliates_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `transactions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`type` enum('income','expense','transfer') NOT NULL,
	`category` varchar(100) NOT NULL,
	`description` text,
	`amount` decimal(12,2) NOT NULL,
	`date` timestamp NOT NULL,
	`status` enum('pending','completed','cancelled') NOT NULL DEFAULT 'completed',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `transactions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `vehicleMaintenance` (
	`id` int AUTO_INCREMENT NOT NULL,
	`vehicleId` int NOT NULL,
	`type` varchar(100) NOT NULL,
	`description` text,
	`cost` decimal(12,2) NOT NULL,
	`date` timestamp NOT NULL,
	`mileage` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `vehicleMaintenance_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `vehicles` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`brand` varchar(100) NOT NULL,
	`model` varchar(100) NOT NULL,
	`year` int NOT NULL,
	`licensePlate` varchar(20) NOT NULL,
	`purchasePrice` decimal(12,2),
	`currentValue` decimal(12,2),
	`mileage` int DEFAULT 0,
	`lastMaintenanceDate` timestamp,
	`nextMaintenanceDate` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `vehicles_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `users` MODIFY COLUMN `role` enum('user','admin','master_affiliate') NOT NULL DEFAULT 'user';--> statement-breakpoint
ALTER TABLE `users` ADD `cpfCnpj` varchar(20);--> statement-breakpoint
ALTER TABLE `users` ADD `phone` varchar(20);--> statement-breakpoint
ALTER TABLE `users` ADD `bankAccount` text;--> statement-breakpoint
ALTER TABLE `users` ADD `userType` enum('pf','pme') DEFAULT 'pf' NOT NULL;