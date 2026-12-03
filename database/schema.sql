-- Digital Store — PostgreSQL schema (v4 : + marketing : codes promo, promotions, bannières, campagnes)

-- TABLES

CREATE TABLE IF NOT EXISTS "public"."cl_category" (
	"id" text NOT NULL,
	"name" text NOT NULL,
	"slug" text NOT NULL,
	"icon" text,
	"image" text,
	"description" text,
	"sortindex" INT2 DEFAULT 0,
	"isremoved" bool DEFAULT FALSE,
	"dtupdated" timestamp,
	"dtcreated" timestamp DEFAULT timezone('utc', now()),
	PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "public"."tbl_product" (
	"id" text NOT NULL,
	"categoryid" text,
	"name" text NOT NULL,
	"slug" text NOT NULL,
	"brand" text,
	"sku" text,
	"summary" text,
	"description" text,
	"image" text,
	"gallery" text[],
	"badge" text,
	"price" numeric(12,2) DEFAULT 0,
	"oldprice" numeric(12,2),
	"rating" numeric(2,1) DEFAULT 4.5,
	"countreviews" INT4 DEFAULT 0,
	"countsold" INT4 DEFAULT 0,
	"stock" INT4 DEFAULT 0,
	"isfeatured" bool DEFAULT FALSE,
	"ispublished" bool DEFAULT TRUE,
	"isremoved" bool DEFAULT FALSE,
	"dtupdated" timestamp,
	"dtcreated" timestamp DEFAULT timezone('utc', now()),
	CONSTRAINT "tbl_product_categoryid_fkey" FOREIGN KEY ("categoryid") REFERENCES "public"."cl_category"("id") ON DELETE SET NULL,
	PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "public"."tbl_variant" (
	"id" text NOT NULL,
	"productid" text NOT NULL,
	"size" text,
	"color" text,
	"colorhex" text,
	"sku" text,
	"price" numeric(12,2),
	"stock" INT4 DEFAULT 0,
	"sortindex" INT2 DEFAULT 0,
	CONSTRAINT "tbl_variant_productid_fkey" FOREIGN KEY ("productid") REFERENCES "public"."tbl_product"("id") ON DELETE CASCADE,
	PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "public"."tbl_customer" (
	"id" text NOT NULL,
	"name" text NOT NULL,
	"phone" text NOT NULL,
	"email" text,
	"city" text,
	"address" text,
	"note" text,
	"countorders" INT4 DEFAULT 0,
	"totalspent" numeric(14,2) DEFAULT 0,
	"dtlastorder" timestamp,
	"dtupdated" timestamp,
	"dtcreated" timestamp DEFAULT timezone('utc', now()),
	PRIMARY KEY ("id")
);

CREATE SEQUENCE IF NOT EXISTS "public"."seq_order" START 1001;

CREATE TABLE IF NOT EXISTS "public"."tbl_order" (
	"id" text NOT NULL,
	"number" text NOT NULL,
	"customerid" text,
	"name" text NOT NULL,
	"phone" text NOT NULL,
	"email" text,
	"city" text,
	"address" text,
	"note" text,
	"status" text DEFAULT 'new',
	"channel" text DEFAULT 'web',
	"payment" text DEFAULT 'cash',
	"countitems" INT4 DEFAULT 0,
	"subtotal" numeric(14,2) DEFAULT 0,
	"shipping" numeric(14,2) DEFAULT 0,
	"total" numeric(14,2) DEFAULT 0,
	"ip" text,
	"ispaid" bool DEFAULT FALSE,
	"dtupdated" timestamp,
	"dtcreated" timestamp DEFAULT timezone('utc', now()),
	CONSTRAINT "tbl_order_customerid_fkey" FOREIGN KEY ("customerid") REFERENCES "public"."tbl_customer"("id") ON DELETE SET NULL,
	PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "public"."tbl_order_item" (
	"id" text NOT NULL,
	"orderid" text NOT NULL,
	"productid" text,
	"variantid" text,
	"name" text NOT NULL,
	"variant" text,
	"image" text,
	"price" numeric(12,2) DEFAULT 0,
	"qty" INT4 DEFAULT 1,
	"total" numeric(14,2) DEFAULT 0,
	CONSTRAINT "tbl_order_item_orderid_fkey" FOREIGN KEY ("orderid") REFERENCES "public"."tbl_order"("id") ON DELETE CASCADE,
	PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "public"."tbl_message" (
	"id" text NOT NULL,
	"name" text NOT NULL,
	"email" text NOT NULL,
	"phone" text,
	"subject" text,
	"body" text NOT NULL,
	"ip" text,
	"isread" bool DEFAULT FALSE,
	"dtcreated" timestamp DEFAULT timezone('utc', now()),
	PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "public"."tbl_subscriber" (
	"id" text NOT NULL,
	"email" text NOT NULL,
	"ip" text,
	"dtcreated" timestamp DEFAULT timezone('utc', now()),
	PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "public"."tbl_setting" (
	"id" text NOT NULL,
	"value" text,
	"dtupdated" timestamp DEFAULT timezone('utc', now()),
	PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "public"."tbl_coupon" (
	"id" text NOT NULL,
	"code" text NOT NULL,
	"description" text,
	"type" text DEFAULT 'percent', -- percent | fixed | shipping
	"value" numeric(12,2) DEFAULT 0,
	"minamount" numeric(12,2) DEFAULT 0,
	"maxuses" INT4 DEFAULT 0, -- 0 = illimité
	"countused" INT4 DEFAULT 0,
	"totaldiscount" numeric(14,2) DEFAULT 0,
	"dtstart" timestamp,
	"dtend" timestamp,
	"isactive" bool DEFAULT TRUE,
	"dtupdated" timestamp,
	"dtcreated" timestamp DEFAULT timezone('utc', now()),
	PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "public"."tbl_promotion" (
	"id" text NOT NULL,
	"name" text NOT NULL,
	"kind" text DEFAULT 'sale', -- flash | sale
	"percent" INT2 NOT NULL,
	"scope" text DEFAULT 'all', -- all | category | products
	"categoryid" text,
	"productids" text[],
	"dtstart" timestamp NOT NULL,
	"dtend" timestamp NOT NULL,
	"isactive" bool DEFAULT TRUE,
	"dtupdated" timestamp,
	"dtcreated" timestamp DEFAULT timezone('utc', now()),
	PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "public"."tbl_banner" (
	"id" text NOT NULL,
	"kind" text DEFAULT 'slide', -- slide | popup
	"title" text NOT NULL,
	"subtitle" text,
	"image" text,
	"cta" text,
	"url" text,
	"code" text,
	"theme" text DEFAULT 'light', -- light | dark | blue
	"delay" INT2 DEFAULT 5,
	"sortindex" INT2 DEFAULT 0,
	"dtstart" timestamp,
	"dtend" timestamp,
	"isactive" bool DEFAULT TRUE,
	"countclicks" INT4 DEFAULT 0,
	"dtupdated" timestamp,
	"dtcreated" timestamp DEFAULT timezone('utc', now()),
	PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "public"."tbl_campaign" (
	"id" text NOT NULL,
	"name" text NOT NULL,
	"channel" text DEFAULT 'whatsapp', -- whatsapp | email
	"segment" text DEFAULT 'all',
	"filter" text,
	"message" text,
	"code" text,
	"countrecipients" INT4 DEFAULT 0,
	"sent" text[] DEFAULT '{}',
	"dtupdated" timestamp,
	"dtcreated" timestamp DEFAULT timezone('utc', now()),
	PRIMARY KEY ("id")
);

ALTER TABLE "public"."tbl_order" ADD COLUMN IF NOT EXISTS "coupon" text;
ALTER TABLE "public"."tbl_order" ADD COLUMN IF NOT EXISTS "discount" numeric(14,2) DEFAULT 0;

-- VIEWS

DROP VIEW IF EXISTS "public"."view_product";
CREATE VIEW "public"."view_product" AS
	SELECT
		a.id, a.categoryid, a.name, a.slug, a.brand, a.sku, a.summary, a.description, a.image, a.gallery, a.badge,
		-- prix effectif : la meilleure promotion active (vente flash / soldes) s'applique automatiquement
		(CASE WHEN pr.percent IS NOT NULL THEN ROUND(a.price * (100 - pr.percent) / 10000) * 100 ELSE a.price END)::numeric(12,2) AS price,
		(CASE WHEN pr.percent IS NOT NULL THEN GREATEST(COALESCE(a.oldprice, 0), a.price) ELSE a.oldprice END)::numeric(12,2) AS oldprice,
		a.rating, a.countreviews, a.countsold, a.isfeatured, a.ispublished, a.dtupdated, a.dtcreated,
		b.name AS categoryname, b.slug AS categoryslug,
		COALESCE(v.countvariants, 0)::int AS countvariants,
		(CASE WHEN COALESCE(v.countvariants, 0)>0 THEN v.stock ELSE a.stock END)::int AS stock,
		v.sizes, v.colors,
		a.price AS baseprice, a.oldprice AS baseoldprice,
		pr.id AS promoid, pr.name AS promoname, pr.kind AS promokind, pr.percent AS promopercent, pr.dtend AS promoend
	FROM tbl_product a
	LEFT JOIN cl_category b ON b.id=a.categoryid
	LEFT JOIN (
		SELECT productid, COUNT(1) AS countvariants, SUM(stock) AS stock,
			ARRAY_REMOVE(ARRAY_AGG(DISTINCT size), NULL) AS sizes,
			ARRAY_REMOVE(ARRAY_AGG(DISTINCT color), NULL) AS colors
		FROM tbl_variant GROUP BY productid
	) v ON v.productid=a.id
	LEFT JOIN LATERAL (
		SELECT p.id, p.name, p.kind, p.percent, p.dtend FROM tbl_promotion p
		WHERE p.isactive=TRUE AND p.dtstart<=timezone('utc', now()) AND p.dtend>timezone('utc', now())
			AND (p.scope='all' OR (p.scope='category' AND p.categoryid=a.categoryid) OR (p.scope='products' AND a.id=ANY(p.productids)))
		ORDER BY p.percent DESC LIMIT 1
	) pr ON TRUE
	WHERE a.isremoved=FALSE;

DROP VIEW IF EXISTS "public"."view_order";
CREATE VIEW "public"."view_order" AS
	SELECT a.*, (SELECT b.image FROM tbl_order_item b WHERE b.orderid=a.id LIMIT 1) AS image
	FROM tbl_order a;

-- INDEXES

CREATE UNIQUE INDEX IF NOT EXISTS "cl_category_slug_idx" ON "public"."cl_category" ("slug");
CREATE UNIQUE INDEX IF NOT EXISTS "tbl_product_slug_idx" ON "public"."tbl_product" ("slug");
CREATE INDEX IF NOT EXISTS "tbl_product_categoryid_idx" ON "public"."tbl_product" ("categoryid");
CREATE INDEX IF NOT EXISTS "tbl_variant_productid_idx" ON "public"."tbl_variant" ("productid");
CREATE UNIQUE INDEX IF NOT EXISTS "tbl_customer_phone_idx" ON "public"."tbl_customer" ("phone");
CREATE UNIQUE INDEX IF NOT EXISTS "tbl_order_number_idx" ON "public"."tbl_order" ("number");
CREATE INDEX IF NOT EXISTS "tbl_order_dtcreated_idx" ON "public"."tbl_order" ("dtcreated");
CREATE INDEX IF NOT EXISTS "tbl_order_customerid_idx" ON "public"."tbl_order" ("customerid");
CREATE INDEX IF NOT EXISTS "tbl_order_item_orderid_idx" ON "public"."tbl_order_item" ("orderid");
CREATE UNIQUE INDEX IF NOT EXISTS "tbl_coupon_code_idx" ON "public"."tbl_coupon" ("code");
CREATE UNIQUE INDEX IF NOT EXISTS "tbl_subscriber_email_idx" ON "public"."tbl_subscriber" ("email");
