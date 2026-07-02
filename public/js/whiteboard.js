// Declarations
let whiteboard = document.getElementById('whiteboard');
let context = whiteboard.getContext("2d");
var io = io.connect('http://localhost:3000/');

// Dimensions (adjust with CSS accordingly)
whiteboard.width = 0.5025 * window.innerWidth;
whiteboard.height = 0.6375 * window.innerHeight;

// Brush properties
context.strokeStyle = '#363636';
context.lineWidth = 5;
// Brush properties (to be relayed to other clients)
color = context.strokeStyle;
lineWidth = context.lineWidth;

// Background initialization (remove if transparent is wanted)
// TODO: if you want extra functionality, add options to add different background colors
context.fillStyle = 'whitesmoke';
context.fillRect(0, 0, whiteboard.width, whiteboard.height);

// Dimensions (move to CSS)
/*
//https://www.w3schools.com/jsref/prop_style_width.asp
whiteboard.style.width = "500px";
whiteboard.style.height = "500px";
*/

// Test line
/*
context.moveTo(100, 100);
context.lineTo(100, 800);
context.stroke();
*/

// Saving the canvas data as png in local file
// Local command (user can download at their own discretion)
// https://codepen.io/noontz/pen/XWWVYaw
function downloadCanvas() {
    let downloadLink = document.createElement('a');
    downloadLink.setAttribute('download', 'canvas.png');
    let dataURL = whiteboard.toDataURL('image/png');
    let url = dataURL.replace(/^data:image\/png/,'data:application/octet-stream');
    downloadLink.setAttribute('href',url);
	downloadLink.click();
}


// Clear the canvas through a button call
function clearCanvas() {
    context.clearRect(0, 0, whiteboard.width, whiteboard.height);
    // Send command to clear canvas to other clients
    io.emit('clearCanvas');
};

io.on('onClearCanvas', () => {
    context.clearRect(0, 0, whiteboard.width, whiteboard.height);
});

// Changing colors
function changeStrokeColor(colorCode) {
    context.strokeStyle = colorCode;
    color = context.strokeStyle;
    console.log(colorCode);

    // A bit of a hard coded color changing option for other clients, optimize if enough time
    switch(colorCode) {
        case '#363636':
            io.emit('changeColorBlack');
            break;
        case '#48c78e':
            io.emit('changeColorGreen');
            break;
        case '#3e8ed0':
            io.emit('changeColorBlue');
            break;
        case '#ffe08a':
            io.emit('changeColorYellow');
            break;
        /*
        case 'purple':
            io.emit('changeColorPurple');
            break;
        */
        case '#f14668':
            io.emit('changeColorRed');
            break;
    }
};

io.on('onChangeColorBlack', () => {
    console.log('Black');
    context.strokeStyle = '#363636';
});

io.on('onChangeColorGreen', () => {
    console.log('Green');
    context.strokeStyle = '#48c78e';
});

io.on('onChangeColorBlue', () => {
    console.log('Blue');
    context.strokeStyle = '#3e8ed0';
});

io.on('onChangeColorYellow', () => {
    console.log('Yellow');
    context.strokeStyle = '#ffe08a';
});

/*
io.on('onChangeColorPurple', () => {
    console.log('Purple');
    context.strokeStyle = 'purple';
});
*/

io.on('onChangeColorRed', () => {
    console.log('Red');
    context.strokeStyle = '#f14668';
});

// Brush properties
var mouseDown = false;

// Mouse brush click detection
window.onmousedown = () => {
    // Begin a new stroke / path
    context.beginPath();
    context.moveTo(x, y);
    mouseDown = true;
    io.emit('mouseDown', {x, y});
};

// Handles the path seperation for the other users
io.on('onMouseDown', ({x, y}) => {
    context.beginPath();
    context.moveTo(x, y);
});

window.onmouseup = () => {
    mouseDown = false;
};

// Handles the drawing for the other users
io.on('ondraw', ({x, y}) => {
    // Brush properties
    //console.log(x, y);
    context.lineTo(x, y);
    context.stroke();
});

/*
io.on('restore', ({dataURL}) => {
    var savedSession = new Image();
    savedSession.onload = function() {
        context.drawImage(this, 0, 0);
    }
    savedSession.src = dataURL;
})
*/

// Mouse position tracking
// https://www.w3schools.com/tags/canvas_stroke.asp
window.onmousemove = (e) => {
    
    // tune the values (25, 70) when changing the canvas dimensions
    x = e.clientX - 25;
    y = e.clientY - 100;
    //console.log({x, y})
    
    if (mouseDown) {
        //context.strokeStyle = color;
        //context.lineWidth = lineWidth;
        
        // broadcast the stroke data to other users
        io.emit('draw', {x, y});
        // create stroke
        context.lineTo(x, y);
        context.stroke();
        
        //dataURL = whiteboard.toDataURL();
        //context.save();
        //console.log(dataURL)
        //io.emit('restore', {dataURL});
        
        //console.log(document.getElementById('colorpicker').value);
    }
};

// Brush color swap