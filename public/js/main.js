
var searchForm = document.getElementById('searchForm');
var cocktailInput = document.getElementById('itemName');
var cocktailListDiv = document.getElementById('itemResult');

searchForm.onsubmit = function (event) {
    event.preventDefault();
    searchCocktail();
};

// "Autocomplete", call the Main function every time the user types something
cocktailInput.oninput = function () {
    searchCocktail();
};

function loadRecipe(cocktailId) {
    var backEndPoint = '/api/cocktails/' + cocktailId;

    fetch(backEndPoint)
        .then(function (response) {
            return response.json();
        })
        .then(function (data) {
            var selectedCocktail = data.cocktail;
            var ingredients = data.ingredients;
            var garnishes = data.garnishes;

            var imagePath = '/images/Cocktails/' + selectedCocktail.image_file;

            var html = '';

            html += '<div class="ResultInformation">';
            html +=   '<button type="button" onclick="searchCocktail()">⬅ Back to results</button><br><br>';
            html +=   '<h3>' + selectedCocktail.name + '</h3>';
            html +=   '<img src="' + imagePath + '" onerror="this.onerror=null;this.src=\'/images/placeholder.svg\'" alt="' + selectedCocktail.name + '" width="150" height="150"><br>';
            html +=   '<p>Category: ' + selectedCocktail.category + '</p>';
            html +=   '<p>Glassware: ' + selectedCocktail.glassware + '</p>';
            html +=   '<p>Price: €' + selectedCocktail.price + '</p>'+'<br>';

            html +=   '<h4>Method</h4>';
            html +=   '<p>' + selectedCocktail.instructions + '</p>'+'<br>';

            html +=   '<h4>Ingredients</h4>';
            if (ingredients.length > 0) {
                html += '<ul>';
                for (var i = 0; i < ingredients.length; i++) {
                    var ing = ingredients[i];
                    html += '<li>'
                         +   ing.quantity + ' ' + (ing.unit || '') + ' ' + ing.ingredient_name
                         + '</li>';
                }
                html += '</ul>' +'<br>';
            } else {
                html += '<p>No ingredients found.</p>';
            }

            html +=   '<h4>Garnish</h4>';
            if (garnishes.length > 0) {
                html += '<p>' + garnishes[0].description + '</p>';
            } else {
                html += '<p>No garnish.</p>';
            }

            html += '</div>';

            cocktailListDiv.innerHTML = html;
        })
        .catch(function (error) {
            console.log(error);
            cocktailListDiv.innerHTML = '<p>Error loading recipe.</p>';
        });
}

/**
 * Fetch/JSON asynchronous pattern inspired by online AJAX tutorials.
 * @reference https://javascript.plainenglish.io/master-asynchronous-javascript-10-real-world-ajax-projects-to-build-6c0e80b1ebe8
 * @author Lokesh Prajapati
 * My contribution:
 * I adapted the fetch→then→json structure and pattern show in the  Product Filter Page (eCommerce Style) project shown in the referenced
 * to apply and communicate with my own backend API routes and incorporate the data into my search and rendering functions.
 */
function getCocktails(searchText) {
    var cocktailsEndPoint = '/api/cocktails/all?search=' + encodeURIComponent(searchText);

    return fetch(cocktailsEndPoint)
        .then(function (response) {
            return response.json();
        });
}

function getSyrups() {
    var syrupsEndPoint = '/api/syrups';

    return fetch(syrupsEndPoint)
        .then(function (response) {
            return response.json();
        });
}

function renderResults(cocktails, syrups, searchText) {
    var html = '';

    if ((cocktails.length === 0) &&
        (!syrups || syrups.length === 0)) {
        html = '<p>No results found.</p>';
        cocktailListDiv.innerHTML = html;
        return;
    }

    if (cocktails.length > 0) {
        html += '<h3>Cocktails</h3>';
        html += '<ul>';

        for (var i = 0; i < cocktails.length; i++) {
            var currentCocktail = cocktails[i];
            var imagePath = '/images/Cocktails/' + currentCocktail.image_file;

            html += ''
                + '<li style="margin-bottom: 20px;">'
                +   '<strong>' + currentCocktail.name + '</strong><br>'
                +   '<img src="' + imagePath + '" onerror="this.onerror=null;this.src=\'/images/placeholder.svg\'" alt="' + currentCocktail.name + '" width="120" height="120"><br>'
                +   'Category: ' + currentCocktail.category + '<br>'
                +   'Glassware: ' + currentCocktail.glassware + '<br>'
                +   'Price: €' + currentCocktail.price + '<br>'
                +   '<button type="button" onclick="loadRecipe(' + currentCocktail.cocktail_id + ')">'
                +       'View recipe'
                +   '</button>'
                + '</li>';
        }

        html += '</ul>';
    }


    if (syrups.length > 0) {
        var searchLower = searchText.toLowerCase();
        var filteredSyrups = [];

        for (var j = 0; j < syrups.length; j++) {
            var s = syrups[j];
            var nameLower = s.name.toLowerCase();

            if (!searchLower || nameLower.indexOf(searchLower) === 0) {
                filteredSyrups.push(s);
            }
        }

        if (filteredSyrups.length > 0) {
            html += '<h3>Syrups & Preps</h3>';
            html += '<ul>';

            for (var k = 0; k < filteredSyrups.length; k++) {
                var currentSyrup = filteredSyrups[k];

                html += ''
                    + '<li style="margin-bottom: 20px;">'
                    +   '<strong>' + currentSyrup.name + '</strong><br>'
                    +   '<p>Ingredients: ' + currentSyrup.ingredients + '</p>'
                    +   '<p>Instructions: ' + currentSyrup.instructions + '</p>'
                    +   '<p>Shelf life: ' + currentSyrup.shelf_life + '</p>'
                    + '</li>';
            }

            html += '</ul>';
        }
    }

    cocktailListDiv.innerHTML = html;
}

/**
 * Combined API calls using Promise.all().
 * @reference https://medium.com/@gianpaul.r/fetching-from-multiple-api-endpoints-at-once-ffb1b54600f9
 * @author Gianpaul Rachiele
 * The pattern that the autor showed here was applied to my project by creating my own searchCocktail method.
 * 
 * My contribution:
 * My contribution:
    I adapted the Promise.all() pattern obtained from the referenced source to fit the logic of my own application.
    Instead of combining sample APIs, I used it to simultaneously load cocktails and syrups from my own backend, 
    and then passed those results to my custom renderResults() function.
    It should be noted that this is a pattern applied to my project, but it is not a logical idea.
    All application-specific logic, including how results are displayed and how cocktails are obtained as the user types, is entirely my own work.

 */


// Main Function that is gonna fetch both, Cocktails and Syrups
function searchCocktail() {
    var valueInput = cocktailInput.value.trim();

    // run both 
    Promise.all([
        getCocktails(valueInput),
        getSyrups()
    ])
    .then(function (results) {
        var cocktails = results[0];
        var syrups    = results[1];

        renderResults(cocktails, syrups, valueInput);
    })
    .catch(function (error) {
        console.log(error);
        cocktailListDiv.innerHTML = '<p>Error retrieving data.</p>';
    });
}

searchCocktail();

