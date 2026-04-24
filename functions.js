import * as THREE from 'three';
import { BoxLineGeometry } from 'three/addons/geometries/BoxLineGeometry.js';
import { GUI } from 'three/addons/libs/lil-gui.module.min.js';
//import { attribute } from 'three/src/nodes/core/AttributeNode.js';


function getRGB(x, y, width, pixelData) {
// Standard formula for flat arrays: (row * width + column) * 4 channels
const index = (y * width + x) * 4;
return {
    r: pixelData[index],
    g: pixelData[index + 1],
    b: pixelData[index + 2]
};
}

function normalizeRGB(value, low2, high2) {
    const low1 = 0;
    const high1 = 255;
    return low2 + (high2 - low2) * (value - low1) / (high1 - low1);
}

export function rgb_box( scene, width, height, pixelData ) {
    //color distribution cube
    const color_material = new THREE.ShaderMaterial( {

        uniforms: {
            color: { value: new THREE.Color( 0xffffff ) },
        },
        vertexShader: document.getElementById( 'vertexshader' ).textContent,
        fragmentShader: document.getElementById( 'fragmentshader' ).textContent,
        blending: THREE.NormalBlending,
        depthTest: true,                // Respect 3D depth
        depthWrite: true,               // Allow points to block things behind them
        transparent: true              // Set to true only if using 0.5-l alpha

    } );

    const color_geometry = new THREE.BufferGeometry();

    const positions = [];
    const colors = [];

    const n = 3, n2 = n / 2; // particles spread in the cube

    for ( let i = 0; i < width; i ++ ) {
        for ( let j = 0; j < height; j ++ ) {
            //get color
            const color_pixel = getRGB(i, j, width, pixelData);		
            
            // positions
            const x = normalizeRGB(color_pixel.r, 0, n) - n2;
            const y = normalizeRGB(color_pixel.g, 0, n) - n2;
            const z = normalizeRGB(color_pixel.b, 0, n) - n2;

            positions.push( x, y, z );

            // color
            colors.push( color_pixel.r/255, color_pixel.g/255, color_pixel.b/255 );

            }
        }

    color_geometry.setAttribute( 'position', new THREE.Float32BufferAttribute( positions, 3 ) );
    color_geometry.setAttribute( 'color', new THREE.Float32BufferAttribute( colors, 3 ) );

    color_geometry.computeBoundingSphere();

    const points = new THREE.Points( color_geometry, color_material );
    points.rotation.z = Math.PI;
    scene.add( points );

    points.position.set( 5.0, 0, 0 );

    return points;
}

function rgbToHsv(r, g, b) {
    // Normalizing 0-255 to 0-1
    r /= 255;
    g /= 255;
    b /= 255;

    const cMax = Math.max(r, g, b);
    const cMin = Math.min(r, g, b);
    const delta = cMax - cMin;

    let h = 0;
    let s = (cMax === 0) ? 0 : delta / cMax;
    let v = cMax;

    // CRITICAL: Handle delta === 0 to avoid NaN
    if (delta !== 0) {
        if (cMax === r) {
            h = 60 * (((g - b) / delta) % 6);
        } else if (cMax === g) {
            h = 60 * (((b - r) / delta) + 2);
        } else if (cMax === b) {
            h = 60 * (((r - g) / delta) + 4);
        }
    }

    // Normalizing H to [0, 1] as requested
    h = h < 0 ? h + 360 : h; // Ensure positive degrees
    h /= 360;

    if (isNaN(h) || isNaN(s) || isNaN(v)) {
        console.warn(`NaN detected in HSV conversion for H: ${h}, S: ${s}, V: ${v}`);
    }

    return { h, s, v };
}

function setLocation(value, low1=0, high1=1, low2=0, high2=1) {
    return low2 + (high2 - low2) * (value - low1) / (high1 - low1);
}

export function hsv_box( scene, width, height, pixelData ) {
    //color distribution cube
    const color_material = new THREE.ShaderMaterial( {

        uniforms: {
            color: { value: new THREE.Color( 0xffffff ) },
        },
        vertexShader: document.getElementById( 'vertexshader' ).textContent,
        fragmentShader: document.getElementById( 'fragmentshader' ).textContent,
        blending: THREE.NormalBlending,
        depthTest: true,                // Respect 3D depth
        depthWrite: true,               // Allow points to block things behind them
        transparent: true              // Set to true only if using 0.5-l alpha

    } );

    const color_geometry = new THREE.BufferGeometry();

    const positions = [];
    const colors = [];

    const n = 3, n2 = n / 2; // particles spread in the cube

    for ( let i = 0; i < width; i ++ ) {
        for ( let j = 0; j < height; j ++ ) {
            //get color
            const color_pixel = getRGB(i, j, width, pixelData);
            
            //rgb to hsv
            const hsv = rgbToHsv(color_pixel.r, color_pixel.g, color_pixel.b);
            
            // positions
            const z = setLocation(hsv.h, 0, 1, 0, n) - n2;
            const x = setLocation(hsv.v, 0, 1, 0, n) - n2;
            const y = setLocation(hsv.s, 0, 1, 0, n) - n2;

            if (isNaN(x) || isNaN(y) || isNaN(z)) {
                console.warn(`NaN detected in HSV conversion for X: ${x}, Y: ${y}, Z: ${z}`);
            }

            positions.push( x, y, z );

            // color
            colors.push( color_pixel.r/255, color_pixel.g/255, color_pixel.b/255 );

            }
        }

    color_geometry.setAttribute( 'position', new THREE.Float32BufferAttribute( positions, 3 ) );
    color_geometry.setAttribute( 'color', new THREE.Float32BufferAttribute( colors, 3 ) );

    color_geometry.computeBoundingSphere();

    const points = new THREE.Points( color_geometry, color_material );
    points.rotation.z = Math.PI;
    scene.add( points );

    points.position.set( 5.0, 0, 0 );

    return points;
}

function rgbToXyz(r, g, b) {
    // 1. Normalize 0-255 to 0-1 (assuming Linear RGB as per your image)
    const rl = r / 255;
    const gl = g / 255;
    const bl = b / 255;

    // 2. Matrix Multiplication (Row by Column)
    const x = 0.4124564 * rl + 0.3575761 * gl + 0.1804375 * bl;
    const y = 0.2126729 * rl + 0.7151522 * gl + 0.0721750 * bl;
    const z = 0.0193339 * rl + 0.1191920 * gl + 0.9503041 * bl;

    return { x, y, z };
}

export function CIEXYZ_box( scene, width, height, pixelData ) {
    //color distribution cube
    const color_material = new THREE.ShaderMaterial( {

        uniforms: {
            color: { value: new THREE.Color( 0xffffff ) },
        },
        vertexShader: document.getElementById( 'vertexshader' ).textContent,
        fragmentShader: document.getElementById( 'fragmentshader' ).textContent,
        blending: THREE.NormalBlending,
        depthTest: true,                // Respect 3D depth
        depthWrite: true,               // Allow points to block things behind them
        transparent: true              // Set to true only if using 0.5-l alpha

    } );

    const color_geometry = new THREE.BufferGeometry();

    const positions = [];
    const colors = [];

    const n = 3, n2 = n / 2; // particles spread in the cube

    for ( let i = 0; i < width; i ++ ) {
        for ( let j = 0; j < height; j ++ ) {
            //get color
            const color_pixel = getRGB(i, j, width, pixelData);
            
            //rgb to xyz
            const xyz = rgbToXyz(color_pixel.r, color_pixel.g, color_pixel.b);
            
            // positions
            const x = setLocation(xyz.x, 0, 1, 0, n) - n2;
            const y = setLocation(xyz.y, 0, 1, 0, n) - n2;
            const z = setLocation(xyz.z, 0, 1, 0, n) - n2;

            positions.push( x, y, z );

            // color
            colors.push( color_pixel.r/255, color_pixel.g/255, color_pixel.b/255 );

            }
        }

    color_geometry.setAttribute( 'position', new THREE.Float32BufferAttribute( positions, 3 ) );
    color_geometry.setAttribute( 'color', new THREE.Float32BufferAttribute( colors, 3 ) );

    color_geometry.computeBoundingSphere();

    const points = new THREE.Points( color_geometry, color_material );
    points.rotation.z = Math.PI;
    scene.add( points );

    points.position.set( 5.0, 0, 0 );

    return points;
}

function xyzToXyY(X, Y, Z) {
    const sum = X + Y + Z;

    // Convention: return 0,0,0 if sum is 0 to avoid NaN
    if (sum === 0) {
        return { x: 0, y: 0, Y: 0 };
    }

    const x = X / sum;
    const y = Y / sum;
    
    // Y remains the same (luminance)
    return { x, y, Y: Y };
}

export function CIExyY_box( scene, width, height, pixelData ) {
    //color distribution cube
    const color_material = new THREE.ShaderMaterial( {

        uniforms: {
            color: { value: new THREE.Color( 0xffffff ) },
        },
        vertexShader: document.getElementById( 'vertexshader' ).textContent,
        fragmentShader: document.getElementById( 'fragmentshader' ).textContent,
        blending: THREE.NormalBlending,
        depthTest: true,                // Respect 3D depth
        depthWrite: true,               // Allow points to block things behind them
        transparent: true              // Set to true only if using 0.5-l alpha

    } );

    const color_geometry = new THREE.BufferGeometry();

    const positions = [];
    const colors = [];

    const n = 3, n2 = n / 2; // particles spread in the cube

    for ( let i = 0; i < width; i ++ ) {
        for ( let j = 0; j < height; j ++ ) {
            //get color
            const color_pixel = getRGB(i, j, width, pixelData);
            
            //rgb to xyz
            const xyz = rgbToXyz(color_pixel.r, color_pixel.g, color_pixel.b);
            const xyy = xyzToXyY(xyz.x, xyz.y, xyz.z);
            
            // positions
            const x = setLocation(xyy.x, 0, 1, 0, n) - n2;
            const y = setLocation(xyy.y, 0, 1, 0, n) - n2;
            const z = setLocation(xyy.Y, 0, 1, 0, n) - n2;

            positions.push( x, y, z );

            // color
            colors.push( color_pixel.r/255, color_pixel.g/255, color_pixel.b/255 );

            }
        }

    color_geometry.setAttribute( 'position', new THREE.Float32BufferAttribute( positions, 3 ) );
    color_geometry.setAttribute( 'color', new THREE.Float32BufferAttribute( colors, 3 ) );

    color_geometry.computeBoundingSphere();

    const points = new THREE.Points( color_geometry, color_material );
    points.rotation.z = Math.PI;
    scene.add( points );

    points.position.set( 5.0, 0, 0 );

    return points;
}

function f_lab(t) {
    const delta = 6 / 29;
    const deltaSq = delta * delta;
    const deltaCubed = deltaSq * delta;

    if (t > deltaCubed) {
        return Math.pow(t, 1/3);
    } else {
        return (t / (3 * deltaSq)) + (4 / 29);
    }
}

function xyzToLab(X, Y, Z) {
    // D65 White Point constants
    const Xn = 0.95047;
    const Yn = 1.00000;
    const Zn = 1.08883;

    const fX = f_lab(X / Xn);
    const fY = f_lab(Y / Yn);
    const fZ = f_lab(Z / Zn);

    const L = 116 * fY - 16;
    const a = 500 * (fX - fY);
    const b = 200 * (fY - fZ);

    return { L, a, b };
}

export function CIELAB_box( scene, width, height, pixelData ) {
    //color distribution cube
    const color_material = new THREE.ShaderMaterial( {

        uniforms: {
            color: { value: new THREE.Color( 0xffffff ) },
        },
        vertexShader: document.getElementById( 'vertexshader' ).textContent,
        fragmentShader: document.getElementById( 'fragmentshader' ).textContent,
        blending: THREE.NormalBlending,
        depthTest: true,                // Respect 3D depth
        depthWrite: true,               // Allow points to block things behind them
        transparent: true              // Set to true only if using 0.5-l alpha

    } );

    const color_geometry = new THREE.BufferGeometry();

    const positions = [];
    const colors = [];

    const n = 3, n2 = n / 2; // particles spread in the cube

    for ( let i = 0; i < width; i ++ ) {
        for ( let j = 0; j < height; j ++ ) {
            //get color
            const color_pixel = getRGB(i, j, width, pixelData);
            
            //rgb to xyz
            const xyz = rgbToXyz(color_pixel.r, color_pixel.g, color_pixel.b);
            const lab = xyzToLab(xyz.x, xyz.y, xyz.z);
            
            // positions
            const x = setLocation(lab.L, 0, 100, 0, n) - n2;
            const y = setLocation(lab.a, -128, 127, 0, n) - n2;
            const z = setLocation(lab.b, -128, 127, 0, n) - n2;

            positions.push( x, y, z );

            // color
            colors.push( color_pixel.r/255, color_pixel.g/255, color_pixel.b/255 );

            }
        }

    color_geometry.setAttribute( 'position', new THREE.Float32BufferAttribute( positions, 3 ) );
    color_geometry.setAttribute( 'color', new THREE.Float32BufferAttribute( colors, 3 ) );

    color_geometry.computeBoundingSphere();

    const points = new THREE.Points( color_geometry, color_material );
    points.rotation.z = Math.PI;
    scene.add( points );

    points.position.set( 5.0, 0, 0 );

    return points;
}

function labToLch(L, a, b) {
    const C = Math.sqrt(a * a + b * b);
    let h = Math.atan2(b, a); // Returns radians between -PI and PI

    // Convert radians to degrees (0 to 360)
    h = (h * 180) / Math.PI;
    if (h < 0) h += 360;

    // Normalizing H to [0, 1] as requested
    h = h < 0 ? h + 360 : h; // Ensure positive degrees
    h /= 360;

    return { L, C, h };
}

export function CIELCH_box( scene, width, height, pixelData ) {
    //color distribution cube
    const color_material = new THREE.ShaderMaterial( {

        uniforms: {
            color: { value: new THREE.Color( 0xffffff ) },
        },
        vertexShader: document.getElementById( 'vertexshader' ).textContent,
        fragmentShader: document.getElementById( 'fragmentshader' ).textContent,
        blending: THREE.NormalBlending,
        depthTest: true,                // Respect 3D depth
        depthWrite: true,               // Allow points to block things behind them
        transparent: true              // Set to true only if using 0.5-l alpha

    } );

    const color_geometry = new THREE.BufferGeometry();

    const positions = [];
    const colors = [];

    const n = 3, n2 = n / 2; // particles spread in the cube

    for ( let i = 0; i < width; i ++ ) {
        for ( let j = 0; j < height; j ++ ) {
            //get color
            const color_pixel = getRGB(i, j, width, pixelData);
            
            //rgb to xyz
            const xyz = rgbToXyz(color_pixel.r, color_pixel.g, color_pixel.b);
            const lab = xyzToLab(xyz.x, xyz.y, xyz.z);
            const lch = labToLch(lab.L, lab.a, lab.b);
            
            // positions
            const x = setLocation(lch.L, 0, 100, 0, n) - n2;
            const y = setLocation(lch.C, 0, 128, 0, n) - n2;
            const z = setLocation(lch.h, 0, 1, 0, n) - n2;

            positions.push( x, y, z );

            // color
            colors.push( color_pixel.r/255, color_pixel.g/255, color_pixel.b/255 );

            }
        }

    color_geometry.setAttribute( 'position', new THREE.Float32BufferAttribute( positions, 3 ) );
    color_geometry.setAttribute( 'color', new THREE.Float32BufferAttribute( colors, 3 ) );

    color_geometry.computeBoundingSphere();

    const points = new THREE.Points( color_geometry, color_material );
    points.rotation.z = Math.PI;
    scene.add( points );

    points.position.set( 5.0, 0, 0 );

    return points;
}

//gui
export function createGUI(onChangeCallback) {
    const gui = new GUI();
    
    const params = { 
        mode: 0,   //color Space
        source: 0  //image vs video
    };

    //color space dropdown
    gui.add(params, 'mode', { 
        RGB: 0, HSV: 1, CIEXYZ: 2, CIExyY: 3, CIELAB: 4, CIELCH: 5 
    })
    .name('Color Space')
    .onChange(value => {
        //pass both values so the callback knows the full state
        onChangeCallback(parseInt(value), params.source); 
    });

    //image/video
    gui.add(params, 'source', { Image: 0, Video: 1 })
    .name('Input Source')
    .onChange(value => {
        //notify the main script that the source changed
        onChangeCallback(params.mode, parseInt(value));
    });

    return gui;
}

//gui vr
export function createGUI_vr(onChangeCallback) {
    const gui = new GUI();
    
    // Arrays to hold our readable names
    const spaces = ['RGB', 'HSV', 'CIEXYZ', 'CIExyY', 'CIELAB', 'CIELCH'];
    const sources = ['Image', 'Video'];

    const params = { 
        mode: 0,
        currentSpace: 'RGB',   // Text display
        
        source: 0,
        currentSource: 'Image', // Text display
        
        // Button functions
        nextSpace: function() {
            this.mode = (this.mode + 1) % spaces.length; // Loop back to 0 after 5
            this.currentSpace = spaces[this.mode];
            onChangeCallback(this.mode, this.source);
        },
        
        toggleSource: function() {
            this.source = (this.source + 1) % 2; // Toggle between 0 and 1
            this.currentSource = sources[this.source];
            onChangeCallback(this.mode, this.source);
        }
    };

    // --- Color Space Controls ---
    // .listen() makes the UI update when the variable changes
    // .disable() prevents the user from typing in it manually
    gui.add(params, 'currentSpace').name('Color Space').listen().disable();
    gui.add(params, 'nextSpace').name('Next Space (Click Here)');

    // --- Input Source Controls ---
    gui.add(params, 'currentSource').name('Source').listen().disable();
    gui.add(params, 'toggleSource').name('Toggle Video/Image');

    return gui;
}

//gui 2
export function createGUI2(onChangeCallback) {
    const gui = new GUI();
    
    const params = { 
        mode: 0,   //color Space
        channel: 0, //which channel to use for elevation
        source: 0  //image vs video
    };

    //color space dropdown
    gui.add(params, 'mode', { 
        RGB: 0, HSV: 1, CIEXYZ: 2, CIExyY: 3, CIELAB: 4, CIELCH: 5 
    })
    .name('Color Space')
    .onChange(value => {
        //pass both values so the callback knows the full state
        onChangeCallback(parseInt(value), params.channel, params.source); 
    });

    //color space dropdown
    gui.add(params, 'channel', { 
        1: 0, 2: 1, 3: 2
    })
    .name('Channel')
    .onChange(value => {
        //pass both values so the callback knows the full state
        onChangeCallback(params.mode, parseInt(value), params.source); 
    });

    //image/video
    gui.add(params, 'source', { Image: 0, Video: 1 })
    .name('Input Source')
    .onChange(value => {
        //notify the main script that the source changed
        onChangeCallback(params.mode, params.channel, parseInt(value));
    });

    return gui;
}

export function createGUI2_vr(onChangeCallback) {
    const gui = new GUI();
    
    const spaces = ['RGB', 'HSV', 'CIEXYZ', 'CIExyY', 'CIELAB', 'CIELCH'];
    const channels = ['Channel 1', 'Channel 2', 'Channel 3'];
    const sources = ['Image', 'Video'];

    const params = { 
        mode: 0,
        currentSpace: 'RGB',
        
        channel: 0,
        currentChannel: 'Channel 1',
        
        source: 0,
        currentSource: 'Image',
        
        nextSpace: function() {
            this.mode = (this.mode + 1) % spaces.length;
            this.currentSpace = spaces[this.mode];
            onChangeCallback(this.mode, this.channel, this.source);
        },
        
        nextChannel: function() {
            this.channel = (this.channel + 1) % 3;
            this.currentChannel = channels[this.channel];
            onChangeCallback(this.mode, this.channel, this.source);
        },
        
        toggleSource: function() {
            this.source = (this.source + 1) % 2;
            this.currentSource = sources[this.source];
            onChangeCallback(this.mode, this.channel, this.source);
        }
    };

    gui.add(params, 'currentSpace').name('Color Space').listen().disable();
    gui.add(params, 'nextSpace').name('Next Space (Click Here)');
    
    gui.add(params, 'currentChannel').name('Active Channel').listen().disable();
    gui.add(params, 'nextChannel').name('Next Channel (Click Here)');

    gui.add(params, 'currentSource').name('Source').listen().disable();
    gui.add(params, 'toggleSource').name('Toggle Video/Image');

    return gui;
}

export function video_plane(scene, gui) {
    const video = document.createElement('video');
    video.src = 'video.mp4';
    video.muted = true;
    video.loop = true;
    video.crossOrigin = "anonymous"; // Prevents "tainted canvas" errors

    const videoTexture = new THREE.VideoTexture(video);
    const geometry = new THREE.PlaneGeometry(4, 2.25); // Default ratio, adjusts on load
    const material = new THREE.MeshBasicMaterial({ map: videoTexture, side: THREE.DoubleSide });
    const plane = new THREE.Mesh(geometry, material);
    
    plane.visible = false; // Hidden by default until selected
    plane.position.z = -1.6;
    plane.rotation.z = Math.PI;

    scene.add(plane);

    const videoControls = {
        pausePlay: () => video.paused ? video.play() : video.pause(),
        add10sec: () => video.currentTime += 10
    };

    video.onloadeddata = () => {
        const aspect = video.videoHeight / video.videoWidth;
        plane.geometry = new THREE.PlaneGeometry(4, 4 * aspect);
    };

    // Add video controls to your existing GUI
    const folder = gui.addFolder('Video Controls').hide();
    folder.add(videoControls, 'pausePlay').name('Pause/Play');
    folder.add(videoControls, 'add10sec').name('Forward 10s');

    return { video, videoTexture, plane, folder };
}

export function elevation_RGB(scene, width, height, pixelData, originalTexture, mode = 0) {
    const scaleElevation = 0.75;
    const discret = 2;
    const scale = 4.0;
    const factor = height / width;

    //generate the elevation map
    const size = width * height;
    const data = new Float32Array(size);

    for (let i = 0; i < width; i++) {
        for (let j = 0; j < height; j++) {
            //FLIP FIX: Invert the j index for the source pixel data
            const flippedY = (height - 1 - j);

            const pixel = getRGB(i, flippedY, width, pixelData);
            const index = j * width + i;

            if (mode === 0) data[index] = pixel.r / 255;
            else if (mode === 1) data[index] = pixel.g / 255;
            else if (mode === 2) data[index] = pixel.b / 255;
        }
    }

    //create the DataTexture from the array
    const elevationMap = new THREE.DataTexture(data, width, height, THREE.RedFormat, THREE.FloatType);
    elevationMap.needsUpdate = true;

    //material using two textures: Color (Fragment) and Elevation (Vertex)
    const basicElevationMaterial = new THREE.ShaderMaterial({
        vertexShader: document.querySelector('#basicvertexshader').textContent.trim(),
        fragmentShader: document.querySelector('#basicfragmentshader').textContent.trim(),
        uniforms: {
            scaleElevation: { value: scaleElevation },
            tex: { value: originalTexture },      //used for actual colors
            elevationMap: { value: elevationMap }     //used for height
        },
        side: THREE.DoubleSide
    });

    const planeGeometry = new THREE.PlaneGeometry(
        scale, 
        scale * factor, 
        Math.floor(width / discret), 
        Math.floor(height / discret)
    );

    const elevationPlane = new THREE.Mesh(planeGeometry, basicElevationMaterial);
    elevationPlane.position.z = -0.8;
    elevationPlane.rotation.z = Math.PI;

    scene.add(elevationPlane);
    return elevationPlane;
}

export function elevation_HSV(scene, width, height, pixelData, originalTexture, mode = 0) {
    const scaleElevation = 0.75;
    const discret = 2;
    const scale = 4.0;
    const factor = height / width;

    //generate the elevation map
    const size = width * height;
    const data = new Float32Array(size);

    for (let i = 0; i < width; i++) {
        for (let j = 0; j < height; j++) {
            const flippedY = (height - 1 - j);
            const pixel = getRGB(i, flippedY, width, pixelData);
            const index = j * width + i;

            const hsv = rgbToHsv(pixel.r, pixel.g, pixel.b);

            // Logic for your 6+ choices
            if (mode === 0) data[index] = hsv.h;
            else if (mode === 1) data[index] = hsv.s;
            else if (mode === 2) data[index] = hsv.v;
        }
    }

    //create the DataTexture from the array
    const elevationMap = new THREE.DataTexture(data, width, height, THREE.RedFormat, THREE.FloatType);
    elevationMap.needsUpdate = true;

    //material using two textures: Color (Fragment) and Elevation (Vertex)
    const basicElevationMaterial = new THREE.ShaderMaterial({
        vertexShader: document.querySelector('#basicvertexshader').textContent.trim(),
        fragmentShader: document.querySelector('#basicfragmentshader').textContent.trim(),
        uniforms: {
            scaleElevation: { value: scaleElevation },
            tex: { value: originalTexture },      //used for actual colors
            elevationMap: { value: elevationMap }     //used for height
        },
        side: THREE.DoubleSide
    });

    const planeGeometry = new THREE.PlaneGeometry(
        scale, 
        scale * factor, 
        Math.floor(width / discret), 
        Math.floor(height / discret)
    );

    const elevationPlane = new THREE.Mesh(planeGeometry, basicElevationMaterial);
    elevationPlane.position.z = -0.8;
    elevationPlane.rotation.z = Math.PI;

    scene.add(elevationPlane);
    return elevationPlane;
}

export function elevation_CIEXYZ(scene, width, height, pixelData, originalTexture, mode = 0) {
    const scaleElevation = 0.75;
    const discret = 2;
    const scale = 4.0;
    const factor = height / width;

    //generate the elevation map
    const size = width * height;
    const data = new Float32Array(size);

    for (let i = 0; i < width; i++) {
        for (let j = 0; j < height; j++) {
            const flippedY = (height - 1 - j);
            const pixel = getRGB(i, flippedY, width, pixelData);
            const index = j * width + i;

            const xyz = rgbToXyz(pixel.r, pixel.g, pixel.b);

            // mode 0:X, 1:Y, 2:Z
            if (mode === 0) data[index] = xyz.x;
            else if (mode === 1) data[index] = xyz.y;
            else if (mode === 2) data[index] = xyz.z;
        }
    }

    //create the DataTexture from the array
    const elevationMap = new THREE.DataTexture(data, width, height, THREE.RedFormat, THREE.FloatType);
    elevationMap.needsUpdate = true;

    //material using two textures: Color (Fragment) and Elevation (Vertex)
    const basicElevationMaterial = new THREE.ShaderMaterial({
        vertexShader: document.querySelector('#basicvertexshader').textContent.trim(),
        fragmentShader: document.querySelector('#basicfragmentshader').textContent.trim(),
        uniforms: {
            scaleElevation: { value: scaleElevation },
            tex: { value: originalTexture },      //used for actual colors
            elevationMap: { value: elevationMap }     //used for height
        },
        side: THREE.DoubleSide
    });

    const planeGeometry = new THREE.PlaneGeometry(
        scale, 
        scale * factor, 
        Math.floor(width / discret), 
        Math.floor(height / discret)
    );

    const elevationPlane = new THREE.Mesh(planeGeometry, basicElevationMaterial);
    elevationPlane.position.z = -0.8;
    elevationPlane.rotation.z = Math.PI;

    scene.add(elevationPlane);
    return elevationPlane;
}

export function elevation_CIExyY(scene, width, height, pixelData, originalTexture, mode = 0) {
    const scaleElevation = 0.75;
    const discret = 2;
    const scale = 4.0;
    const factor = height / width;

    //generate the elevation map
    const size = width * height;
    const data = new Float32Array(size);

    for (let i = 0; i < width; i++) {
        for (let j = 0; j < height; j++) {
            const flippedY = (height - 1 - j);
            const pixel = getRGB(i, flippedY, width, pixelData);
            const index = j * width + i;

            const xyz = rgbToXyz(pixel.r, pixel.g, pixel.b);
            const xyy = xyzToXyY(xyz.x, xyz.y, xyz.z);

            // mode 0:x, 1:y, 2:Y (Luminance)
            if (mode === 0) data[index] = xyy.x;
            else if (mode === 1) data[index] = xyy.y;
            else if (mode === 2) data[index] = xyy.Y;
        }
    }

    //create the DataTexture from the array
    const elevationMap = new THREE.DataTexture(data, width, height, THREE.RedFormat, THREE.FloatType);
    elevationMap.needsUpdate = true;

    //material using two textures: Color (Fragment) and Elevation (Vertex)
    const basicElevationMaterial = new THREE.ShaderMaterial({
        vertexShader: document.querySelector('#basicvertexshader').textContent.trim(),
        fragmentShader: document.querySelector('#basicfragmentshader').textContent.trim(),
        uniforms: {
            scaleElevation: { value: scaleElevation },
            tex: { value: originalTexture },      //used for actual colors
            elevationMap: { value: elevationMap }     //used for height
        },
        side: THREE.DoubleSide
    });

    const planeGeometry = new THREE.PlaneGeometry(
        scale, 
        scale * factor, 
        Math.floor(width / discret), 
        Math.floor(height / discret)
    );

    const elevationPlane = new THREE.Mesh(planeGeometry, basicElevationMaterial);
    elevationPlane.position.z = -0.8;
    elevationPlane.rotation.z = Math.PI;

    scene.add(elevationPlane);
    return elevationPlane;
}

export function elevation_CIELAB(scene, width, height, pixelData, originalTexture, mode = 0) {
    const scaleElevation = 0.75;
    const discret = 2;
    const scale = 4.0;
    const factor = height / width;

    //generate the elevation map
    const size = width * height;
    const data = new Float32Array(size);

    for (let i = 0; i < width; i++) {
        for (let j = 0; j < height; j++) {
            const flippedY = (height - 1 - j);
            const pixel = getRGB(i, flippedY, width, pixelData);
            const index = j * width + i;

            const xyz = rgbToXyz(pixel.r, pixel.g, pixel.b);
            const lab = xyzToLab(xyz.x, xyz.y, xyz.z);

            // mode 0:L, 1:a, 2:b
            if (mode === 0) data[index] = setLocation(lab.L, 0, 100, 0, 1);
            else if (mode === 1) data[index] = setLocation(lab.a, -128, 127, 0, 1);
            else if (mode === 2) data[index] = setLocation(lab.b, -128, 127, 0, 1);
        }
    }

    //create the DataTexture from the array
    const elevationMap = new THREE.DataTexture(data, width, height, THREE.RedFormat, THREE.FloatType);
    elevationMap.needsUpdate = true;

    //material using two textures: Color (Fragment) and Elevation (Vertex)
    const basicElevationMaterial = new THREE.ShaderMaterial({
        vertexShader: document.querySelector('#basicvertexshader').textContent.trim(),
        fragmentShader: document.querySelector('#basicfragmentshader').textContent.trim(),
        uniforms: {
            scaleElevation: { value: scaleElevation },
            tex: { value: originalTexture },      //used for actual colors
            elevationMap: { value: elevationMap }     //used for height
        },
        side: THREE.DoubleSide
    });

    const planeGeometry = new THREE.PlaneGeometry(
        scale, 
        scale * factor, 
        Math.floor(width / discret), 
        Math.floor(height / discret)
    );

    const elevationPlane = new THREE.Mesh(planeGeometry, basicElevationMaterial);
    elevationPlane.position.z = -0.8;
    elevationPlane.rotation.z = Math.PI;

    scene.add(elevationPlane);
    return elevationPlane;
}

export function elevation_CIELCH(scene, width, height, pixelData, originalTexture, mode = 0) {
    const scaleElevation = 0.75;
    const discret = 2;
    const scale = 4.0;
    const factor = height / width;

    //generate the elevation map
    const size = width * height;
    const data = new Float32Array(size);

    for (let i = 0; i < width; i++) {
        for (let j = 0; j < height; j++) {
            const flippedY = (height - 1 - j);
            const pixel = getRGB(i, flippedY, width, pixelData);
            const index = j * width + i;

            const xyz = rgbToXyz(pixel.r, pixel.g, pixel.b);
            const lab = xyzToLab(xyz.x, xyz.y, xyz.z);
            const lch = labToLch(lab.L, lab.a, lab.b);

            // mode 0:L, 1:C, 2:h
            if (mode === 0) data[index] = setLocation(lch.L, 0, 100, 0, 1);
            else if (mode === 1) data[index] = setLocation(lch.C, 0, 128, 0, 1);
            else if (mode === 2) data[index] = lch.h; //already normalized 0-1 in your func
        }
    }

    //create the DataTexture from the array
    const elevationMap = new THREE.DataTexture(data, width, height, THREE.RedFormat, THREE.FloatType);
    elevationMap.needsUpdate = true;

    //material using two textures: Color (Fragment) and Elevation (Vertex)
    const basicElevationMaterial = new THREE.ShaderMaterial({
        vertexShader: document.querySelector('#basicvertexshader').textContent.trim(),
        fragmentShader: document.querySelector('#basicfragmentshader').textContent.trim(),
        uniforms: {
            scaleElevation: { value: scaleElevation },
            tex: { value: originalTexture },      //used for actual colors
            elevationMap: { value: elevationMap }     //used for height
        },
        side: THREE.DoubleSide
    });

    const planeGeometry = new THREE.PlaneGeometry(
        scale, 
        scale * factor, 
        Math.floor(width / discret), 
        Math.floor(height / discret)
    );

    const elevationPlane = new THREE.Mesh(planeGeometry, basicElevationMaterial);
    elevationPlane.position.z = -0.8;
    elevationPlane.rotation.z = Math.PI;

    scene.add(elevationPlane);
    return elevationPlane;
}