-- Fictional sample values for a local/demo environment only.
INSERT INTO business_settings (businessName, address, currency, acceptingOrders, serviceAreaConfig, deliveryFeeRules)
VALUES ('Mnyovu Direct — DEMO', '34 Macintyre Street, Jeppestown, Johannesburg, 2043', 'ZAR', 1, '{"label":"Johannesburg Central","status":"sample"}', '{"feeCents":2500,"status":"sample"}');

INSERT INTO menu_categories (name, displayOrder, active) VALUES ('Mains', 1, 1), ('Sides', 2, 1), ('Sweet things', 3, 1);
INSERT INTO riders (displayName, active) VALUES ('Rider 1', 1), ('Rider 2', 1);

-- Do not use these demo values in production without owner approval.
INSERT INTO delivery_areas (name, active, boundaryConfig, feeCents, estimatedMinutes, sortOrder)
VALUES ('Johannesburg Central — SAMPLE ONLY', 1, '{"type":"manual-approval-required"}', 2500, NULL, 1);
