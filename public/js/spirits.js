var spiritsListDiv = document.getElementById('SpiritsList');
var spiritsPerCocktail = document.getElementById('SpiritsChart');

window.onload = function () {
    loadAllSpirits();
    loadSpiritPerCocktail();
};

function loadAllSpirits(){
    var backEndPoint = '/api/spirits';

    fetch(backEndPoint)
    .then(function (response){
        return response.json();
    })
    .then(function (spirits){
        var html = '';

        if (spirits.length === 0){
            html = '<p>No Spirits found</p>';
        }else {
            for (var i = 0; i < spirits.length; i++) {
                    var s = spirits[i];

                    html += ''
                        + '<li style="margin-bottom: 15px;">'
                        +   '<strong>' + s.name + '</strong><br>'
                        +   '<p>' + s.description + '</p>'
                        + '</li>';
                }
        }
        spiritsListDiv.innerHTML = html;
    })
    .catch(function (error){
        console.log(error);
        spiritsListDiv.innerHTML = '<p>Error getting the List of Spirits</p>'
    });
}

function loadSpiritPerCocktail(){
    var backEndPoint = '/api/stats/cocktails-by-spirit';

    if (!spiritsPerCocktail) return;

    fetch(backEndPoint)
    .then(function (response){
        return response.json();
    })
    .then(function (stats){
        if (stats.length === 0){
            console.log("No stats available");
            return;
        }

        //Labels and values obtained from the api response
        var labels = [];
        var values = [];

        for (var i = 0; i < stats.length; i++){
            labels.push(stats[i].spirit_category);
            values.push(Number(stats[i].total_cocktails))
        }

        new Chart(spiritsPerCocktail, {
            type: 'pie',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Cocktails per Spirit',
                    data: values,
                    backgroundColor: [
                        '#4aa8ff',
                        '#ff6384',
                        '#36a2eb',
                        '#ffcd56',
                        '#9966ff',
                        '#4bc0c0',
                        '#ff9f40'
                    ]
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            color: '#b7e9ff'
                        }
                    }
                }
            }
        });

    })
    .catch(function (error){
        console.log('Error loading spirits stats:', error);
    });
}