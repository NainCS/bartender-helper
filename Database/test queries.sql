
select * from categories;

select * from glassware;

select * from cocktails;

select * from ingredients where name LIKE '%Mezcal%';

select * from cocktail_ingredients;

select * from garnishes;

select * from syrups_and_preps;


--Get cocktails with ingredients and instructions
SELECT
    c.cocktail_id,
    c.name        AS cocktail_name,
    c.instructions,
    i.name        AS ingredient_name,
    ci.quantity,
    ci.unit
FROM cocktails c
JOIN cocktail_ingredients ci
    ON c.cocktail_id = ci.cocktail_id
JOIN ingredients i
    ON ci.ingredient_id = i.ingredient_id
ORDER BY
    c.cocktail_id;


-- Query to get ingredients of a specific cocktail (example 10 - mojito)
SELECT 
	i.name AS ingredient_name,
    ci.quantity,
    ci.unit
FROM cocktail_ingredients ci
JOIN ingredients i ON ci.ingredient_id = i.ingredient_id
WHERE ci.cocktail_id = 10
ORDER BY ci.cocktail_ingredient_id;

-- Query to get the garnish of a specific cocktail (example 10 - mojito)
SELECT description
FROM garnishes
WHERE cocktail_id = 10;


--Query to get all the alcocholic ingredients (spirits)
SELECT 
    ingredient_id,
    name,
    description
FROM ingredients
WHERE is_alcoholic = TRUE
  AND description NOT ILIKE '%wine%'
  AND description NOT ILIKE '%sparkling%'
  AND description NOT ILIKE '%champagne%'
  AND description NOT ILIKE '%shrub%'
  AND description NOT ILIKE '%foam%'
  AND description NOT ILIKE '%bitters%'
ORDER BY name;

-- Query to get all syrups and preps
SELECT 
	syrups_id,
    name,
    ingredients,
    instructions,
    shelf_life
FROM syrups_and_preps
ORDER BY name;


--Query to see how many cocktials use each spirit
select
	case
		when i.description ILIKE '%rum%' then 'Rum'
		when i.description ILIKE '%gin%' then 'Gin'
		when i.description ILIKE '%vodka%' then 'Vodka'
		when i.description ILIKE '%tequila%' then 'Tequila'
		when i.description ILIKE '%whiskey%' or i.description ILIKE '%bourbon%' then 'Whiskey'
		when i.description ILIKE '%cognac%' then 'Cognac'
		else 'Other'
	end as spirit_category,
	count(distinct c.cocktail_id) as total_cocktails
from cocktails c
join cocktail_ingredients ci on c.cocktail_id = ci.cocktail_id
join ingredients i on i.ingredient_id = ci.ingredient_id
where i.is_alcoholic = True
group by spirit_category
order by total_cocktails desc;
