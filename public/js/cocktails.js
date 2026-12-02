var cocktailListDiv = document.getElementById('CocktailList');

window.onload = function(){
    loadAllCocktails();
};

function loadAllCocktails(){
    var backEndPoint = '/api/cocktails/all';

    fetch(backEndPoint)
    .then(function (response){
        return response.json();
    })
    .then(function (cocktails){
        var html = '';

        if (cocktails.length === 0){
            html = '<p>No cocktails found.</p>';
        }else {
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
                        +   '<button type="button" onclick="loadCocktailRecipe(' + currentCocktail.cocktail_id + ')">'
                        +       'View recipe'
                        +   '</button>'
                        + '</li>';
                }

            html += '</ul>';
        }

        cocktailListDiv.innerHTML = html;
    })
    .catch(function (error){
        console.log(error);
        cocktailListDiv.innerHTML = '<p>Error getting the list of cocktails.</p>';
    });
}

function loadCocktailRecipe (cocktailId){

    var backEndPoint = '/api/cocktails/' + cocktailId;

    fetch(backEndPoint)
        .then(function (response){
            return response.json();
        })
        .then(function (data){
            var selectedCocktail = data.cocktail;
            var ingredients = data.ingredients;
            var garnishes = data.garnishes;

            var imagePath = '/images/Cocktails/' + selectedCocktail.image_file;

            var html = '';

            html += '<div id="ResultInformation">';

            html +=   '<button type="button" onclick="loadAllCocktails()">⬅ Back to the Cocktail List</button><br><br>';
            html +=   '<h3>' + selectedCocktail.name + '</h3>';
            html +=   '<img src="' + imagePath + '" onerror="this.onerror=null;this.src=\'/images/placeholder.svg\'" alt="' + selectedCocktail.name + '" width="150" height="150"><br>';
            html +=   '<p>Category: ' + selectedCocktail.category + '</p>';
            html +=   '<p>Glassware: ' + selectedCocktail.glassware + '</p>';
            html +=   '<p>Price: €' + selectedCocktail.price + '</p>' + '<br>';

            
            html +=   '<h4>Method</h4>';
            html +=   '<p>' + selectedCocktail.instructions + '</p>' + '<br>';

            html +=   '<h4>Ingredients</h4>';
            if (ingredients && ingredients.length > 0) {
                html += '<ul>';
                for (var i = 0; i < ingredients.length; i++) {
                    var ing = ingredients[i];
                    html += '<li>'
                         +   ing.quantity + ' ' + (ing.unit || '') + ' ' + ing.ingredient_name
                         + '</li>';
                }
                html += '</ul>' + '<br>';
            } else {
                html += '<p>No ingredients found.</p>';
            }

            html +=   '<h4>Garnish</h4>';
            if (garnishes && garnishes.length > 0) {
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