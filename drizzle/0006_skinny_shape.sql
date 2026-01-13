CREATE TABLE `accountingRegimes` (
	`id` int AUTO_INCREMENT NOT NULL,
	`companyId` int NOT NULL,
	`regimeType` enum('cash','accrual') NOT NULL,
	`effectiveDate` timestamp NOT NULL,
	`isActive` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `accountingRegimes_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `accountsPayable` (
	`id` int AUTO_INCREMENT NOT NULL,
	`companyId` int NOT NULL,
	`supplierId` int,
	`supplierName` varchar(255) NOT NULL,
	`invoiceNumber` varchar(50) NOT NULL,
	`invoiceDate` timestamp NOT NULL,
	`dueDate` timestamp NOT NULL,
	`amount` decimal(12,2) NOT NULL,
	`paidAmount` decimal(12,2) NOT NULL DEFAULT '0',
	`status` enum('pending','partial_paid','paid','overdue','cancelled') NOT NULL DEFAULT 'pending',
	`costCenterId` int,
	`description` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `accountsPayable_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `accountsReceivable` (
	`id` int AUTO_INCREMENT NOT NULL,
	`companyId` int NOT NULL,
	`clientId` int,
	`clientName` varchar(255) NOT NULL,
	`invoiceNumber` varchar(50) NOT NULL,
	`invoiceDate` timestamp NOT NULL,
	`dueDate` timestamp NOT NULL,
	`amount` decimal(12,2) NOT NULL,
	`receivedAmount` decimal(12,2) NOT NULL DEFAULT '0',
	`status` enum('pending','partial_paid','paid','overdue','cancelled') NOT NULL DEFAULT 'pending',
	`description` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `accountsReceivable_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `bankAccounts` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`accountName` varchar(100) NOT NULL,
	`bankCode` varchar(10) NOT NULL,
	`bankName` varchar(100) NOT NULL,
	`accountNumber` varchar(255) NOT NULL,
	`accountType` enum('checking','savings','investment') NOT NULL,
	`balance` decimal(12,2) NOT NULL DEFAULT '0',
	`isActive` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `bankAccounts_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `clients` (
	`id` int AUTO_INCREMENT NOT NULL,
	`companyId` int NOT NULL,
	`clientName` varchar(255) NOT NULL,
	`cnpjCpf` varchar(20),
	`email` varchar(320),
	`phone` varchar(20),
	`address` text,
	`creditLimit` decimal(12,2),
	`paymentTerms` varchar(100),
	`isActive` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `clients_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `companies` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`companyName` varchar(255) NOT NULL,
	`cnpj` varchar(20) NOT NULL,
	`legalName` varchar(255),
	`industry` varchar(100),
	`foundedDate` timestamp,
	`address` text,
	`city` varchar(100),
	`state` varchar(2),
	`zipCode` varchar(10),
	`phone` varchar(20),
	`email` varchar(320),
	`website` varchar(255),
	`taxRegime` enum('simples','lucro_real','lucro_presumido') NOT NULL,
	`isActive` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `companies_id` PRIMARY KEY(`id`),
	CONSTRAINT `companies_cnpj_unique` UNIQUE(`cnpj`)
);
--> statement-breakpoint
CREATE TABLE `costCenterTransactions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`costCenterId` int NOT NULL,
	`transactionId` int NOT NULL,
	`amount` decimal(12,2) NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `costCenterTransactions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `costCenters` (
	`id` int AUTO_INCREMENT NOT NULL,
	`companyId` int NOT NULL,
	`centerName` varchar(100) NOT NULL,
	`centerCode` varchar(50) NOT NULL,
	`description` text,
	`budget` decimal(12,2),
	`manager` varchar(100),
	`isActive` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `costCenters_id` PRIMARY KEY(`id`),
	CONSTRAINT `costCenters_centerCode_unique` UNIQUE(`centerCode`)
);
--> statement-breakpoint
CREATE TABLE `creditCardInvoices` (
	`id` int AUTO_INCREMENT NOT NULL,
	`creditCardId` int NOT NULL,
	`month` int NOT NULL,
	`year` int NOT NULL,
	`totalAmount` decimal(12,2) NOT NULL,
	`minimumPayment` decimal(12,2) NOT NULL,
	`dueDate` timestamp NOT NULL,
	`status` enum('open','partial_paid','paid') NOT NULL DEFAULT 'open',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `creditCardInvoices_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `creditCards` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`cardName` varchar(100) NOT NULL,
	`cardNumber` varchar(255) NOT NULL,
	`cardBrand` varchar(50) NOT NULL,
	`expiryMonth` int NOT NULL,
	`expiryYear` int NOT NULL,
	`cvv` varchar(255),
	`limit` decimal(12,2) NOT NULL,
	`currentBalance` decimal(12,2) NOT NULL DEFAULT '0',
	`dueDay` int NOT NULL,
	`isActive` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `creditCards_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `currencies` (
	`id` int AUTO_INCREMENT NOT NULL,
	`code` varchar(3) NOT NULL,
	`name` varchar(100) NOT NULL,
	`symbol` varchar(10) NOT NULL,
	`isActive` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `currencies_id` PRIMARY KEY(`id`),
	CONSTRAINT `currencies_code_unique` UNIQUE(`code`)
);
--> statement-breakpoint
CREATE TABLE `exchangeRates` (
	`id` int AUTO_INCREMENT NOT NULL,
	`fromCurrency` varchar(3) NOT NULL,
	`toCurrency` varchar(3) NOT NULL,
	`rate` decimal(12,6) NOT NULL,
	`date` timestamp NOT NULL,
	`source` varchar(100),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `exchangeRates_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `financialCalendar` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`eventType` enum('bill_due','salary','investment_return','expense','custom') NOT NULL,
	`title` varchar(200) NOT NULL,
	`description` text,
	`amount` decimal(12,2),
	`dueDate` timestamp NOT NULL,
	`category` varchar(100),
	`isRecurring` boolean NOT NULL DEFAULT false,
	`recurringPattern` varchar(50),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `financialCalendar_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `multiCurrencyTransactions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`originalAmount` decimal(12,2) NOT NULL,
	`originalCurrency` varchar(3) NOT NULL,
	`convertedAmount` decimal(12,2) NOT NULL,
	`convertedCurrency` varchar(3) NOT NULL,
	`exchangeRate` decimal(12,6) NOT NULL,
	`transactionId` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `multiCurrencyTransactions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `orders` (
	`id` int AUTO_INCREMENT NOT NULL,
	`companyId` int NOT NULL,
	`clientId` int NOT NULL,
	`orderNumber` varchar(50) NOT NULL,
	`orderDate` timestamp NOT NULL,
	`dueDate` timestamp NOT NULL,
	`totalAmount` decimal(12,2) NOT NULL,
	`status` enum('pending','processing','shipped','delivered','cancelled') NOT NULL DEFAULT 'pending',
	`description` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `orders_id` PRIMARY KEY(`id`),
	CONSTRAINT `orders_orderNumber_unique` UNIQUE(`orderNumber`)
);
--> statement-breakpoint
CREATE TABLE `quotes` (
	`id` int AUTO_INCREMENT NOT NULL,
	`companyId` int NOT NULL,
	`clientId` int NOT NULL,
	`quoteNumber` varchar(50) NOT NULL,
	`quoteDate` timestamp NOT NULL,
	`expiryDate` timestamp NOT NULL,
	`totalAmount` decimal(12,2) NOT NULL,
	`status` enum('draft','sent','accepted','rejected','expired') NOT NULL DEFAULT 'draft',
	`description` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `quotes_id` PRIMARY KEY(`id`),
	CONSTRAINT `quotes_quoteNumber_unique` UNIQUE(`quoteNumber`)
);
--> statement-breakpoint
CREATE TABLE `salesCommissions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`companyId` int NOT NULL,
	`salesmanId` int NOT NULL,
	`orderId` int NOT NULL,
	`commissionPercentage` decimal(5,2) NOT NULL,
	`commissionAmount` decimal(12,2) NOT NULL,
	`status` enum('pending','approved','paid') NOT NULL DEFAULT 'pending',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `salesCommissions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `suppliers` (
	`id` int AUTO_INCREMENT NOT NULL,
	`companyId` int NOT NULL,
	`supplierName` varchar(255) NOT NULL,
	`cnpjCpf` varchar(20),
	`email` varchar(320),
	`phone` varchar(20),
	`address` text,
	`paymentTerms` varchar(100),
	`isActive` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `suppliers_id` PRIMARY KEY(`id`)
);
