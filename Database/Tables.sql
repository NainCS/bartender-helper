-- Queries to drop the tables (used to clean information when making mistakes)
DROP TABLE IF EXISTS cocktail_ingredients CASCADE;
DROP TABLE IF EXISTS garnishes CASCADE;
DROP TABLE IF EXISTS syrups_and_preps CASCADE;
DROP TABLE IF EXISTS cocktails CASCADE;
DROP TABLE IF EXISTS ingredients CASCADE;
DROP TABLE IF EXISTS glassware CASCADE;
DROP TABLE IF EXISTS categories CASCADE;

ALTER SEQUENCE IF EXISTS categories_id_seq RESTART WITH 1;
ALTER SEQUENCE IF EXISTS glassware_id_seq RESTART WITH 1;
ALTER SEQUENCE IF EXISTS cocktails_id_seq RESTART WITH 1;
ALTER SEQUENCE IF EXISTS ingredients_id_seq RESTART WITH 1;
ALTER SEQUENCE IF EXISTS cocktail_ingredients_id_seq RESTART WITH 1;
ALTER SEQUENCE IF EXISTS garnishes_id_seq RESTART WITH 1;
ALTER SEQUENCE IF EXISTS syrups_and_preps_id_seq RESTART WITH 1;

CREATE TABLE categories (
    categorie_id SERIAL PRIMARY KEY,
    name VARCHAR(50) NOT NULL UNIQUE,
    description TEXT
);

CREATE TABLE glassware (
	glassware_id SERIAL PRIMARY KEY,
	name TEXT NOT NULL UNIQUE
);

CREATE TABLE cocktails (
    cocktail_id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    category_id INTEGER NOT NULL REFERENCES categories(categorie_id),
    price DECIMAL(8,2),
    glassware_id INTEGER NOT NULL REFERENCES glassware(glassware_id),
    instructions TEXT,
    image_file VARCHAR(255),
	is_special BOOLEAN DEFAULT FALSE
);

CREATE TABLE syrups_and_preps (
    syrups_id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    ingredients TEXT,
    instructions TEXT NOT NULL,
    shelf_life VARCHAR(50),
    is_homemade BOOLEAN DEFAULT TRUE
);

CREATE TABLE ingredients (
    ingredient_id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    description VARCHAR(50),
    is_alcoholic BOOLEAN DEFAULT TRUE,
	syrups_id INTEGER REFERENCES syrups_and_preps(syrups_id)
);

CREATE TABLE cocktail_ingredients (
	cocktail_ingredient_id SERIAL PRIMARY KEY,
    cocktail_id INTEGER REFERENCES cocktails(cocktail_id) ON DELETE CASCADE,
    ingredient_id INTEGER REFERENCES ingredients(ingredient_id),
    quantity DECIMAL(8,2),
    unit VARCHAR(20)
);


CREATE TABLE garnishes (
    id SERIAL PRIMARY KEY,
    cocktail_id INTEGER REFERENCES cocktails(cocktail_id) ON DELETE CASCADE,
    description TEXT NOT NULL
);


-- Indexes to improve speed at look ups
CREATE INDEX idx_cocktail_ingredients_cocktail_id ON cocktail_ingredients(cocktail_id);

CREATE INDEX idx_cocktail_ingredients_ingredient_id ON cocktail_ingredients(ingredient_id);

CREATE INDEX idx_cocktails_category_id ON cocktails(category_id);

CREATE INDEX idx_cocktails_glassware_id ON cocktails(glassware_id);
