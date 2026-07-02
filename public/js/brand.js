//Sets the navbar brand image to the image fetched from this api
//Just to show an example of a simple fetch 
fetch('https://cdn.discordapp.com/attachments/859658851099738152/1098416618322792499/Mint.png')
    .then(resp => resp.url)
    .then(function(image) {
        let brand = document.getElementById('navbarBrand');
        brand.src = image;
    });