
const express = require('express');
const db =  require('./db');    //db connection
const path = require('path');  //To not having problems with the absolute path with Express

const app = express();
const PORT = 3000;

// static files
app.use(express.static(path.join(__dirname, 'public')));

//Route to my main HTML File or home page
app.get('/', (request, response) => {
  response.sendFile(path.join(__dirname, 'public', 'index.html'));
});

//Rout to my Cocktails page
app.get('/cocktails', (request, response) => {
  response.sendFile(path.join(__dirname, 'public', 'pages', 'cocktails.html'));
});
//Route to my Spirits page
app.get('/spirits', (request, response) => {
  response.sendFile(path.join(__dirname, 'public', 'pages', 'spirits.html'));
});
//Route to my Syrups page
app.get('/syrups', (request, response) => {
  response.sendFile(path.join(__dirname, 'public', 'pages', 'syrups.html'));
});

//endpoint to get a List of 20 cocktails to be dispplay in the main
app.get('/api/cocktails', async (request, response) => {
  const sql = `
    SELECT 
      c.cocktail_id,
      c.name,
      c.price,
      c.image_file,
      cat.name AS category,
      g.name  AS glassware
    FROM cocktails c
    JOIN categories cat ON c.category_id = cat.categorie_id
    JOIN glassware g    ON c.glassware_id = g.glassware_id
    ORDER BY c.name
    LIMIT 20;
    `;

  try {
    const result = await db.query(sql);
    response.json(result.rows);
  } catch (err) {
    console.error('DB error:', err);
    response.status(500).send('Database error');
  }
});


//Full list of cocktails to be display in the cocktail page
app.get('/api/cocktails/all', async (request, response) => {
  const search = (request.query.search || '').trim();

  let sql = `
    SELECT 
      c.cocktail_id,
      c.name,
      c.price,
      c.image_file,
      cat.name AS category,
      g.name  AS glassware
    FROM cocktails c
    JOIN categories cat ON c.category_id = cat.categorie_id
    JOIN glassware g    ON c.glassware_id = g.glassware_id
  `;
  const params = [];

  if (search) {
    sql += ' WHERE c.name ILIKE $1';
    params.push('%' + search + '%'); 
  }

  sql += ' ORDER BY c.name';

  try {
    const result = await db.query(sql, params);
    response.json(result.rows);
  } catch (err) {
    console.error('DB error:', err);
    response.status(500).send('Database error');
  }
});

// get the cocktail information
app.get('/api/cocktails/:id', async (request, response) => {
  const id = request.params.id;

  try {
    // a) main cocktail info
    const cocktailResult = await db.query(
      `
      SELECT 
        c.cocktail_id,
        c.name,
        c.price,
        c.instructions,
        c.image_file,
        cat.name AS category,
        g.name  AS glassware
      FROM cocktails c
      JOIN categories cat ON c.category_id = cat.categorie_id
      JOIN glassware g    ON c.glassware_id = g.glassware_id
      WHERE c.cocktail_id = $1;
      `,
      [id]
    );

    if (cocktailResult.rows.length === 0) {
      return response.status(404).json({ error: 'Cocktail not found' });
    }

    const cocktail = cocktailResult.rows[0];

    // b) ingredients for this cocktail
    const ingredientsResult = await db.query(
      `
      SELECT 
        i.name AS ingredient_name,
        ci.quantity,
        ci.unit
      FROM cocktail_ingredients ci
      JOIN ingredients i ON ci.ingredient_id = i.ingredient_id
      WHERE ci.cocktail_id = $1
      ORDER BY ci.cocktail_ingredient_id;
      `,
      [id]
    );

    // c) garnish (may be 0 or 1 row)
    const garnishResult = await db.query(
      `
      SELECT description
      FROM garnishes
      WHERE cocktail_id = $1;
      `,
      [id]
    );

    response.json({
      cocktail: cocktail,
      ingredients: ingredientsResult.rows,
      garnishes: garnishResult.rows, 
    });
  } catch (err) {
    console.error('DB error:', err);
    response.status(500).send('Database error');
  }
});

// all alcoholic ingredients
// ALL ALCOHOLIC INGREDIENTS (SPIRITS / LIQUEURS / WINES)
app.get('/api/spirits', async (request, response) => {
  const sql = `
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
  `;
  try {
    const result = await db.query(sql);
    response.json(result.rows);
  } catch (err) {
    console.error('DB error /api/spirits:', err);
    response.status(500).send('Database error');
  }
});

// all syrups and preps
app.get('/api/syrups', async (request, response) => {
  const sql = `
    SELECT 
      syrups_id,
      name,
      ingredients,
      instructions,
      shelf_life
    FROM syrups_and_preps
    ORDER BY name;
  `;

  try {
    const result = await db.query(sql);
    response.json(result.rows);   // send an array of syrup objects to the frontend
  } catch (err) {
    console.error('DB error /api/syrups:', err);
    response.status(500).send('Database error');
  }
});

// an endpoint to get stats - how many cocktails use each spirit
app.get ('/api/stats/cocktails-by-spirit', async (request, response) =>{
  const sql = `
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
  `;
  try {
    const result = await db.query(sql);
    response.json(result.rows);
  }catch (err){
    console.error('Error retrieving the cocktails per spirit:', err);
    response.status(500).json({ error: 'Internal server error'});
  }
});


app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
