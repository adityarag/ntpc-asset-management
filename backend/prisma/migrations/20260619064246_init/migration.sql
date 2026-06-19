-- CreateTable
CREATE TABLE `system_settings` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `setting_key` VARCHAR(100) NOT NULL,
    `setting_value` TEXT NULL,
    `updated_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_by` INTEGER NULL,

    UNIQUE INDEX `system_settings_setting_key_key`(`setting_key`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `users` (
    `id` VARCHAR(36) NOT NULL,
    `username` VARCHAR(191) NOT NULL,
    `password` VARCHAR(191) NOT NULL,
    `fullName` VARCHAR(191) NOT NULL,
    `role` VARCHAR(191) NOT NULL DEFAULT 'ADMIN',
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `lastLoginAt` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `users_username_key`(`username`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `vendors` (
    `id` VARCHAR(36) NOT NULL,
    `name` VARCHAR(191) NOT NULL,
    `contactPerson` VARCHAR(191) NULL,
    `phone` VARCHAR(191) NULL,
    `email` VARCHAR(191) NULL,
    `address` VARCHAR(191) NULL,
    `gstNumber` VARCHAR(191) NULL,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `vendors_name_key`(`name`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `employees` (
    `id` VARCHAR(36) NOT NULL,
    `employeeId` VARCHAR(191) NOT NULL,
    `name` VARCHAR(191) NOT NULL,
    `designation` VARCHAR(191) NULL,
    `contactNumber` VARCHAR(191) NULL,
    `emailId` VARCHAR(191) NULL,
    `raxNumber` VARCHAR(191) NULL,
    `location` ENUM('Plant Area', 'Admin Building', 'Service Building', 'Township') NOT NULL DEFAULT 'Plant Area',
    `subLocation` VARCHAR(100) NULL,
    `remarks` TEXT NULL,
    `isDeleted` BOOLEAN NOT NULL DEFAULT false,
    `deletedAt` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `employees_employeeId_key`(`employeeId`),
    INDEX `employees_employeeId_idx`(`employeeId`),
    INDEX `employees_name_idx`(`name`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `computers` (
    `id` VARCHAR(36) NOT NULL,
    `computerType` ENUM('DESKTOP', 'LAPTOP', 'SERVER', 'WORKSTATION', 'ALL_IN_ONE', 'MINI_PC', 'OTHER') NOT NULL DEFAULT 'DESKTOP',
    `cpuMake` VARCHAR(191) NULL,
    `modelNumber` VARCHAR(191) NULL,
    `serialNumber` VARCHAR(191) NOT NULL,
    `poNumber` VARCHAR(191) NULL,
    `poDate` DATETIME(3) NULL,
    `warrantyStart` DATETIME(3) NULL,
    `warrantyEnd` DATETIME(3) NULL,
    `installationDate` DATETIME(3) NULL,
    `assetNumber` VARCHAR(191) NULL,
    `ipAddress` VARCHAR(191) NULL,
    `hostName` VARCHAR(191) NULL,
    `macAddress` VARCHAR(191) NULL,
    `issueDate` DATETIME(3) NULL,
    `issuePurpose` VARCHAR(191) NULL,
    `location` ENUM('Plant Area', 'Admin Building', 'Service Building', 'Township') NOT NULL DEFAULT 'Plant Area',
    `subLocation` VARCHAR(100) NULL,
    `remarks` TEXT NULL,
    `status` ENUM('AVAILABLE', 'ISSUED', 'DISPOSED', 'UNDER_REPAIR', 'RETURNED') NOT NULL DEFAULT 'AVAILABLE',
    `qrCode` TEXT NULL,
    `isDeleted` BOOLEAN NOT NULL DEFAULT false,
    `deletedAt` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `computers_serialNumber_key`(`serialNumber`),
    UNIQUE INDEX `computers_assetNumber_key`(`assetNumber`),
    INDEX `computers_serialNumber_idx`(`serialNumber`),
    INDEX `computers_assetNumber_idx`(`assetNumber`),
    INDEX `computers_status_idx`(`status`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `printers` (
    `id` VARCHAR(36) NOT NULL,
    `printerType` ENUM('INKJET', 'LASER', 'DOT_MATRIX', 'SCANNER', 'MULTIFUNCTION', 'PLOTTER', 'OTHER') NOT NULL DEFAULT 'LASER',
    `make` VARCHAR(191) NULL,
    `modelNumber` VARCHAR(191) NULL,
    `serialNumber` VARCHAR(191) NOT NULL,
    `poNumber` VARCHAR(191) NULL,
    `poDate` DATETIME(3) NULL,
    `warrantyStart` DATETIME(3) NULL,
    `warrantyEnd` DATETIME(3) NULL,
    `installationDate` DATETIME(3) NULL,
    `assetNumber` VARCHAR(191) NULL,
    `ipAddress` VARCHAR(191) NULL,
    `location` ENUM('Plant Area', 'Admin Building', 'Service Building', 'Township') NOT NULL DEFAULT 'Plant Area',
    `subLocation` VARCHAR(100) NULL,
    `status` ENUM('AVAILABLE', 'ISSUED', 'DISPOSED', 'UNDER_REPAIR', 'RETURNED') NOT NULL DEFAULT 'AVAILABLE',
    `remarks` TEXT NULL,
    `qrCode` TEXT NULL,
    `isDeleted` BOOLEAN NOT NULL DEFAULT false,
    `deletedAt` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `printers_serialNumber_key`(`serialNumber`),
    UNIQUE INDEX `printers_assetNumber_key`(`assetNumber`),
    INDEX `printers_serialNumber_idx`(`serialNumber`),
    INDEX `printers_status_idx`(`status`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `network_devices` (
    `id` VARCHAR(36) NOT NULL,
    `componentType` ENUM('SWITCH', 'ROUTER', 'FIREWALL', 'ACCESS_POINT', 'MODEM', 'PATCH_PANEL', 'MEDIA_CONVERTER', 'OTHER') NOT NULL DEFAULT 'SWITCH',
    `companyMake` VARCHAR(191) NULL,
    `modelNumber` VARCHAR(191) NULL,
    `serialNumber` VARCHAR(191) NOT NULL,
    `poNumber` VARCHAR(191) NULL,
    `poDate` DATETIME(3) NULL,
    `warrantyStart` DATETIME(3) NULL,
    `warrantyEnd` DATETIME(3) NULL,
    `installationDate` DATETIME(3) NULL,
    `assetNumber` VARCHAR(191) NULL,
    `ipAddress` VARCHAR(191) NULL,
    `location` ENUM('Plant Area', 'Admin Building', 'Service Building', 'Township') NOT NULL DEFAULT 'Plant Area',
    `subLocation` VARCHAR(100) NULL,
    `status` ENUM('AVAILABLE', 'ISSUED', 'DISPOSED', 'UNDER_REPAIR', 'RETURNED') NOT NULL DEFAULT 'AVAILABLE',
    `remarks` TEXT NULL,
    `qrCode` TEXT NULL,
    `isDeleted` BOOLEAN NOT NULL DEFAULT false,
    `deletedAt` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `network_devices_serialNumber_key`(`serialNumber`),
    UNIQUE INDEX `network_devices_assetNumber_key`(`assetNumber`),
    INDEX `network_devices_serialNumber_idx`(`serialNumber`),
    INDEX `network_devices_status_idx`(`status`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ups_devices` (
    `id` VARCHAR(36) NOT NULL,
    `upsRating` VARCHAR(191) NULL,
    `make` VARCHAR(191) NULL,
    `modelNumber` VARCHAR(191) NULL,
    `serialNumber` VARCHAR(191) NOT NULL,
    `poNumber` VARCHAR(191) NULL,
    `poDate` DATETIME(3) NULL,
    `warrantyStart` DATETIME(3) NULL,
    `warrantyEnd` DATETIME(3) NULL,
    `installationDate` DATETIME(3) NULL,
    `assetNumber` VARCHAR(191) NULL,
    `ipAddress` VARCHAR(191) NULL,
    `location` ENUM('Plant Area', 'Admin Building', 'Service Building', 'Township') NOT NULL DEFAULT 'Plant Area',
    `subLocation` VARCHAR(100) NULL,
    `remarks` TEXT NULL,
    `status` ENUM('AVAILABLE', 'ISSUED', 'DISPOSED', 'UNDER_REPAIR', 'RETURNED') NOT NULL DEFAULT 'AVAILABLE',
    `qrCode` TEXT NULL,
    `isDeleted` BOOLEAN NOT NULL DEFAULT false,
    `deletedAt` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `ups_devices_serialNumber_key`(`serialNumber`),
    UNIQUE INDEX `ups_devices_assetNumber_key`(`assetNumber`),
    INDEX `ups_devices_serialNumber_idx`(`serialNumber`),
    INDEX `ups_devices_status_idx`(`status`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `cctv_devices` (
    `id` VARCHAR(36) NOT NULL,
    `cctvType` ENUM('IP_CAMERA', 'ANALOG_CAMERA', 'PTZ_CAMERA', 'DOME_CAMERA', 'BULLET_CAMERA', 'DVR', 'NVR', 'OTHER') NOT NULL DEFAULT 'IP_CAMERA',
    `make` VARCHAR(191) NULL,
    `modelNumber` VARCHAR(191) NULL,
    `serialNumber` VARCHAR(191) NOT NULL,
    `poNumber` VARCHAR(191) NULL,
    `poDate` DATETIME(3) NULL,
    `warrantyStart` DATETIME(3) NULL,
    `warrantyEnd` DATETIME(3) NULL,
    `installationDate` DATETIME(3) NULL,
    `assetNumber` VARCHAR(191) NULL,
    `ipAddress` VARCHAR(191) NULL,
    `location` ENUM('Plant Area', 'Admin Building', 'Service Building', 'Township') NOT NULL DEFAULT 'Plant Area',
    `subLocation` VARCHAR(100) NULL,
    `status` ENUM('AVAILABLE', 'ISSUED', 'DISPOSED', 'UNDER_REPAIR', 'RETURNED') NOT NULL DEFAULT 'AVAILABLE',
    `remarks` TEXT NULL,
    `qrCode` TEXT NULL,
    `isDeleted` BOOLEAN NOT NULL DEFAULT false,
    `deletedAt` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `cctv_devices_serialNumber_key`(`serialNumber`),
    UNIQUE INDEX `cctv_devices_assetNumber_key`(`assetNumber`),
    INDEX `cctv_devices_serialNumber_idx`(`serialNumber`),
    INDEX `cctv_devices_status_idx`(`status`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `other_components` (
    `id` VARCHAR(36) NOT NULL,
    `itemName` VARCHAR(191) NOT NULL,
    `companyMake` VARCHAR(191) NULL,
    `modelNumber` VARCHAR(191) NULL,
    `serialNumber` VARCHAR(191) NOT NULL,
    `poNumber` VARCHAR(191) NULL,
    `poDate` DATETIME(3) NULL,
    `warrantyStart` DATETIME(3) NULL,
    `warrantyEnd` DATETIME(3) NULL,
    `installationDate` DATETIME(3) NULL,
    `assetNumber` VARCHAR(191) NULL,
    `ipAddress` VARCHAR(191) NULL,
    `location` ENUM('Plant Area', 'Admin Building', 'Service Building', 'Township') NOT NULL DEFAULT 'Plant Area',
    `subLocation` VARCHAR(100) NULL,
    `status` ENUM('AVAILABLE', 'ISSUED', 'DISPOSED', 'UNDER_REPAIR', 'RETURNED') NOT NULL DEFAULT 'AVAILABLE',
    `remarks` TEXT NULL,
    `qrCode` TEXT NULL,
    `isDeleted` BOOLEAN NOT NULL DEFAULT false,
    `deletedAt` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `other_components_serialNumber_key`(`serialNumber`),
    UNIQUE INDEX `other_components_assetNumber_key`(`assetNumber`),
    INDEX `other_components_serialNumber_idx`(`serialNumber`),
    INDEX `other_components_status_idx`(`status`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `asset_assignments` (
    `id` VARCHAR(36) NOT NULL,
    `employeeId` VARCHAR(36) NOT NULL,
    `assetType` VARCHAR(191) NOT NULL,
    `computerId` VARCHAR(36) NULL,
    `printerId` VARCHAR(36) NULL,
    `networkDeviceId` VARCHAR(36) NULL,
    `upsDeviceId` VARCHAR(36) NULL,
    `cctvDeviceId` VARCHAR(36) NULL,
    `otherComponentId` VARCHAR(36) NULL,
    `issueDate` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `returnDate` DATETIME(3) NULL,
    `accessories` TEXT NULL,
    `location` ENUM('Plant Area', 'Admin Building', 'Service Building', 'Township') NOT NULL DEFAULT 'Plant Area',
    `subLocation` VARCHAR(100) NULL,
    `remarks` TEXT NULL,
    `status` ENUM('ISSUED', 'RETURNED', 'TRANSFERRED') NOT NULL DEFAULT 'ISSUED',
    `transferredFromId` VARCHAR(36) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `asset_assignments_employeeId_idx`(`employeeId`),
    INDEX `asset_assignments_status_idx`(`status`),
    INDEX `asset_assignments_assetType_idx`(`assetType`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `asset_history` (
    `id` VARCHAR(36) NOT NULL,
    `assetType` VARCHAR(191) NOT NULL,
    `computerId` VARCHAR(36) NULL,
    `printerId` VARCHAR(36) NULL,
    `networkDeviceId` VARCHAR(36) NULL,
    `upsDeviceId` VARCHAR(36) NULL,
    `cctvDeviceId` VARCHAR(36) NULL,
    `otherComponentId` VARCHAR(36) NULL,
    `employeeId` VARCHAR(36) NULL,
    `action` VARCHAR(191) NOT NULL,
    `actionDate` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `fromLocation` VARCHAR(100) NULL,
    `toLocation` VARCHAR(100) NULL,
    `fromEmployee` VARCHAR(191) NULL,
    `toEmployee` VARCHAR(191) NULL,
    `remarks` TEXT NULL,
    `performedBy` VARCHAR(191) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `asset_history_assetType_idx`(`assetType`),
    INDEX `asset_history_employeeId_idx`(`employeeId`),
    INDEX `asset_history_actionDate_idx`(`actionDate`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `warranty_tracking` (
    `id` VARCHAR(36) NOT NULL,
    `assetType` VARCHAR(191) NOT NULL,
    `computerId` VARCHAR(36) NULL,
    `printerId` VARCHAR(36) NULL,
    `networkDeviceId` VARCHAR(36) NULL,
    `upsDeviceId` VARCHAR(36) NULL,
    `cctvDeviceId` VARCHAR(36) NULL,
    `otherComponentId` VARCHAR(36) NULL,
    `warrantyStart` DATETIME(3) NULL,
    `warrantyEnd` DATETIME(3) NULL,
    `amcStart` DATETIME(3) NULL,
    `amcEnd` DATETIME(3) NULL,
    `vendorName` VARCHAR(191) NULL,
    `alertSent` BOOLEAN NOT NULL DEFAULT false,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `warranty_tracking_computerId_key`(`computerId`),
    UNIQUE INDEX `warranty_tracking_printerId_key`(`printerId`),
    UNIQUE INDEX `warranty_tracking_networkDeviceId_key`(`networkDeviceId`),
    UNIQUE INDEX `warranty_tracking_upsDeviceId_key`(`upsDeviceId`),
    UNIQUE INDEX `warranty_tracking_cctvDeviceId_key`(`cctvDeviceId`),
    UNIQUE INDEX `warranty_tracking_otherComponentId_key`(`otherComponentId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `stock_entries` (
    `id` VARCHAR(36) NOT NULL,
    `description` TEXT NOT NULL,
    `vendorId` VARCHAR(36) NULL,
    `vendorName` VARCHAR(191) NULL,
    `quantity` INTEGER NOT NULL,
    `rate` DECIMAL(12, 2) NOT NULL,
    `amount` DECIMAL(12, 2) NOT NULL,
    `totalAmount` DECIMAL(12, 2) NOT NULL,
    `billNumber` VARCHAR(191) NULL,
    `billDate` DATETIME(3) NULL,
    `remarks` TEXT NULL,
    `isDeleted` BOOLEAN NOT NULL DEFAULT false,
    `deletedAt` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `stock_entries_billDate_idx`(`billDate`),
    INDEX `stock_entries_vendorId_idx`(`vendorId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `sundry_purchases` (
    `id` VARCHAR(36) NOT NULL,
    `description` TEXT NOT NULL,
    `vendorId` VARCHAR(36) NULL,
    `vendorName` VARCHAR(191) NULL,
    `quantity` INTEGER NOT NULL,
    `rate` DECIMAL(12, 2) NOT NULL,
    `amount` DECIMAL(12, 2) NOT NULL,
    `totalAmount` DECIMAL(12, 2) NOT NULL,
    `billNumber` VARCHAR(191) NULL,
    `billDate` DATETIME(3) NULL,
    `category` VARCHAR(191) NULL,
    `remarks` TEXT NULL,
    `isDeleted` BOOLEAN NOT NULL DEFAULT false,
    `deletedAt` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `sundry_purchases_billDate_idx`(`billDate`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `audit_logs` (
    `id` VARCHAR(36) NOT NULL,
    `userId` VARCHAR(36) NULL,
    `username` VARCHAR(191) NOT NULL,
    `action` ENUM('CREATE', 'UPDATE', 'DELETE', 'LOGIN', 'LOGOUT', 'ISSUE', 'RETURN', 'TRANSFER', 'EXPORT', 'IMPORT', 'BACKUP', 'RESTORE') NOT NULL,
    `module` VARCHAR(191) NOT NULL,
    `recordId` VARCHAR(36) NULL,
    `oldValues` JSON NULL,
    `newValues` JSON NULL,
    `ipAddress` VARCHAR(191) NULL,
    `userAgent` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `audit_logs_userId_idx`(`userId`),
    INDEX `audit_logs_action_idx`(`action`),
    INDEX `audit_logs_module_idx`(`module`),
    INDEX `audit_logs_createdAt_idx`(`createdAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `asset_assignments` ADD CONSTRAINT `asset_assignments_employeeId_fkey` FOREIGN KEY (`employeeId`) REFERENCES `employees`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `asset_assignments` ADD CONSTRAINT `asset_assignments_computerId_fkey` FOREIGN KEY (`computerId`) REFERENCES `computers`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `asset_assignments` ADD CONSTRAINT `asset_assignments_printerId_fkey` FOREIGN KEY (`printerId`) REFERENCES `printers`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `asset_assignments` ADD CONSTRAINT `asset_assignments_networkDeviceId_fkey` FOREIGN KEY (`networkDeviceId`) REFERENCES `network_devices`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `asset_assignments` ADD CONSTRAINT `asset_assignments_upsDeviceId_fkey` FOREIGN KEY (`upsDeviceId`) REFERENCES `ups_devices`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `asset_assignments` ADD CONSTRAINT `asset_assignments_cctvDeviceId_fkey` FOREIGN KEY (`cctvDeviceId`) REFERENCES `cctv_devices`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `asset_assignments` ADD CONSTRAINT `asset_assignments_otherComponentId_fkey` FOREIGN KEY (`otherComponentId`) REFERENCES `other_components`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `asset_history` ADD CONSTRAINT `asset_history_employeeId_fkey` FOREIGN KEY (`employeeId`) REFERENCES `employees`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `asset_history` ADD CONSTRAINT `asset_history_computerId_fkey` FOREIGN KEY (`computerId`) REFERENCES `computers`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `asset_history` ADD CONSTRAINT `asset_history_printerId_fkey` FOREIGN KEY (`printerId`) REFERENCES `printers`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `asset_history` ADD CONSTRAINT `asset_history_networkDeviceId_fkey` FOREIGN KEY (`networkDeviceId`) REFERENCES `network_devices`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `asset_history` ADD CONSTRAINT `asset_history_upsDeviceId_fkey` FOREIGN KEY (`upsDeviceId`) REFERENCES `ups_devices`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `asset_history` ADD CONSTRAINT `asset_history_cctvDeviceId_fkey` FOREIGN KEY (`cctvDeviceId`) REFERENCES `cctv_devices`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `asset_history` ADD CONSTRAINT `asset_history_otherComponentId_fkey` FOREIGN KEY (`otherComponentId`) REFERENCES `other_components`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `warranty_tracking` ADD CONSTRAINT `warranty_tracking_computerId_fkey` FOREIGN KEY (`computerId`) REFERENCES `computers`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `warranty_tracking` ADD CONSTRAINT `warranty_tracking_printerId_fkey` FOREIGN KEY (`printerId`) REFERENCES `printers`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `warranty_tracking` ADD CONSTRAINT `warranty_tracking_networkDeviceId_fkey` FOREIGN KEY (`networkDeviceId`) REFERENCES `network_devices`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `warranty_tracking` ADD CONSTRAINT `warranty_tracking_upsDeviceId_fkey` FOREIGN KEY (`upsDeviceId`) REFERENCES `ups_devices`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `warranty_tracking` ADD CONSTRAINT `warranty_tracking_cctvDeviceId_fkey` FOREIGN KEY (`cctvDeviceId`) REFERENCES `cctv_devices`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `warranty_tracking` ADD CONSTRAINT `warranty_tracking_otherComponentId_fkey` FOREIGN KEY (`otherComponentId`) REFERENCES `other_components`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `stock_entries` ADD CONSTRAINT `stock_entries_vendorId_fkey` FOREIGN KEY (`vendorId`) REFERENCES `vendors`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `sundry_purchases` ADD CONSTRAINT `sundry_purchases_vendorId_fkey` FOREIGN KEY (`vendorId`) REFERENCES `vendors`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `audit_logs` ADD CONSTRAINT `audit_logs_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
