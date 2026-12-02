var syrupsListDiv = document.getElementById('SyrupsList');

window.onload = function (){
    loadAllSyrups();
};


function loadAllSyrups(){
    var backEndPoint = '/api/syrups';

    fetch(backEndPoint)
    .then(function (response){
        return response.json();
    })
    .then(function (syrups){
        var html = '';

        if (syrups.length === 0){
            html = '<p>No syrups or preps found.</p>';
        } else {

            for (var i = 0; i < syrups.length; i++) {
                var s = syrups[i];

                html += ''
                    + '<li style="margin-bottom: 20px;">'
                    +   '<strong>' + s.name + '</strong><br>'
                    +   '<p>Ingredients: ' + s.ingredients + '</p>'
                    +   '<p>Instructions: ' + s.instructions + '</p>'
                    +   '<p>Shelf life: ' + s.shelf_life + '</p>'
                    + '</li>';
            }

        }
        syrupsListDiv.innerHTML = html;
    })
    .catch(function (error){
        console.log(error);
        syrupsListDiv.innerHTML = '<p>Error retrieving syrups.</p>';
    });
}
