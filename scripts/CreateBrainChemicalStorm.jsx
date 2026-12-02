/*
 * Beynin Icindeki Kimyasal Firtina
 * After Effects ExtendScript
 *
 * Kullanim:
 * 1. File > Scripts > Run Script File...
 * 2. Betigi secin.
 *
 * Olusturulan 1920x1080, 30 fps, 15 saniye ana kompozisyona
 * kontrol katmani, bildirim, sinir agi, odak isigi ve parcacik katmanlari ekler.
 */

(function () {
    app.beginUndoGroup("Create Brain Chemical Storm");

    var project = app.project;
    if (!project) {
        project = app.newProject();
    }

    var width = 1920;
    var height = 1080;
    var duration = 15;
    var frameRate = 30;

    var mainComp = project.items.addComp(
        "01_MAIN_Beyin_Kimyasal_Firtina",
        width,
        height,
        1,
        duration,
        frameRate
    );
    mainComp.bgColor = [0.02, 0.02, 0.04];

    function addFolder(name) {
        var folder = project.items.addFolder(name);
        return folder;
    }

    function moveSourceToFolder(layer, folder) {
        if (layer && layer.source && layer.source.parentFolder) {
            layer.source.parentFolder = folder;
        }
    }

    var folders = {
        controls: addFolder("00_CONTROLS"),
        background: addFolder("10_BACKGROUND"),
        network: addFolder("20_NETWORK"),
        notification: addFolder("30_NOTIFICATION"),
        particles: addFolder("40_PARTICLES"),
        focus: addFolder("50_FOCUS"),
        camera: addFolder("60_CAMERA")
    };

    function addSolid(comp, name, color, folder) {
        var solid = comp.layers.addSolid(
            color,
            name,
            width,
            height,
            1,
            duration
        );
        moveSourceToFolder(solid, folder);
        return solid;
    }

    function addEllipse(comp, name, center, radius, color, folder) {
        var solid = comp.layers.addSolid(color, name, radius * 2, radius * 2, 1, duration);
        solid.position.setValue(center);
        solid.property("ADBE Transform Group").property("ADBE Anchor Point").setValue([radius, radius]);

        var masks = solid.property("Masks");
        var mask = masks.addProperty("ADBE Mask Parade");
        var shape = new Shape();
        shape.vertices = [
            [radius, 0],
            [radius + radius, radius],
            [radius, radius * 2],
            [0, radius]
        ];
        shape.inTangents = [
            [-radius * 0.5522, 0],
            [0, -radius * 0.5522],
            [radius * 0.5522, 0],
            [0, radius * 0.5522]
        ];
        shape.outTangents = [
            [radius * 0.5522, 0],
            [0, radius * 0.5522],
            [-radius * 0.5522, 0],
            [0, -radius * 0.5522]
        ];
        shape.closed = true;
        mask.property("Mask Shape").setValue(shape);
        moveSourceToFolder(solid, folder);
        return solid;
    }

    function addGlow(layer, radius, intensity) {
        var glow = layer.property("Effects").addProperty("ADBE Glo2");
        glow.property("ADBE Glo2-0002").setValue(15);
        glow.property("ADBE Glo2-0003").setValue(radius);
        glow.property("ADBE Glo2-0004").setValue(intensity);
        return glow;
    }

    function addShapeLine(comp, name, a, b, color, strokeWidth, folder) {
        var shapeLayer = comp.layers.addShape();
        shapeLayer.name = name;
        moveSourceToFolder(shapeLayer, folder);

        var contents = shapeLayer.property("ADBE Root Vectors Group");
        var group = contents.addProperty("ADBE Vector Group");
        var groupContents = group.property("ADBE Vectors Group");
        var path = groupContents.addProperty("ADBE Vector Shape - Group");
        var stroke = groupContents.addProperty("ADBE Vector Graphic - Stroke");

        var bezier = new Shape();
        bezier.vertices = [a, b];
        bezier.inTangents = [[0, 0], [0, 0]];
        bezier.outTangents = [[0, 0], [0, 0]];
        bezier.closed = false;
        path.property("Path").setValue(bezier);
        stroke.property("ADBE Vector Stroke Color").setValue(color);
        stroke.property("ADBE Vector Stroke Width").setValue(strokeWidth);
        stroke.property("ADBE Vector Stroke Opacity").setValue(55);
        return shapeLayer;
    }

    // 00 - Control panel
    var control = mainComp.layers.addSolid([1, 1, 1], "00_CONTROLS", 50, 50, 1, duration);
    moveSourceToFolder(control, folders.controls);
    control.guideLayer = true;
    control.property("ADBE Transform Group").property("ADBE Opacity").setValue(0);

    var notificationTime = control.property("Effects").addProperty("ADBE Slider Control");
    notificationTime.name = "Notification Trigger";
    notificationTime.property("Slider").setValue(4);

    var masterIntensity = control.property("Effects").addProperty("ADBE Slider Control");
    masterIntensity.name = "Master Intensity";
    masterIntensity.property("Slider").setValue(100);

    var audioPlaceholder = control.property("Effects").addProperty("ADBE Slider Control");
    audioPlaceholder.name = "Audio Amplitude";
    audioPlaceholder.property("Slider").setValue(0);

    // 10 - Background
    var bg = addSolid(mainComp, "10_BACKGROUND", [0.025, 0.025, 0.055], folders.background);

    var bgGlow = addSolid(mainComp, "10_SUBTLE_RADIAL_GLOW", [0.09, 0.05, 0.18], folders.background);
    bgGlow.blendingMode = BlendingMode.ADD;
    bgGlow.property("ADBE Transform Group").property("ADBE Opacity").setValue(20);
    bgGlow.property("ADBE Transform Group").property("ADBE Scale").setValue([68, 68]);
    bgGlow.property("ADBE Transform Group").property("ADBE Position").setValue([960, 540]);
    addGlow(bgGlow, 180, 1.2);

    var grid = mainComp.layers.addShape();
    grid.name = "10_CYAN_GRID";
    moveSourceToFolder(grid, folders.background);
    grid.property("ADBE Transform Group").property("ADBE Opacity").setValue(18);
    var gridContents = grid.property("ADBE Root Vectors Group");

    for (var gx = 0; gx <= width; gx += 120) {
        var vg = gridContents.addProperty("ADBE Vector Group");
        var gc = vg.property("ADBE Vectors Group");
        var gp = gc.addProperty("ADBE Vector Shape - Group");
        var gs = gc.addProperty("ADBE Vector Graphic - Stroke");
        var gsShape = new Shape();
        gsShape.vertices = [[gx, 0], [gx, height]];
        gsShape.closed = false;
        gp.property("Path").setValue(gsShape);
        gs.property("ADBE Vector Stroke Color").setValue([0.08, 0.35, 0.55]);
        gs.property("ADBE Vector Stroke Width").setValue(1);
    }
    for (var gy = 0; gy <= height; gy += 120) {
        var hg = gridContents.addProperty("ADBE Vector Group");
        var hc = hg.property("ADBE Vectors Group");
        var hp = hc.addProperty("ADBE Vector Shape - Group");
        var hs = hc.addProperty("ADBE Vector Graphic - Stroke");
        var hsShape = new Shape();
        hsShape.vertices = [[0, gy], [width, gy]];
        hsShape.closed = false;
        hp.property("Path").setValue(hsShape);
        hs.property("ADBE Vector Stroke Color").setValue([0.08, 0.35, 0.55]);
        hs.property("ADBE Vector Stroke Width").setValue(1);
    }

    // 20 - Neural network
    var nodeData = [
        [720, 390, 12], [820, 320, 9], [930, 350, 14], [1040, 300, 10],
        [1130, 390, 13], [650, 500, 10], [790, 480, 16], [920, 510, 11],
        [1050, 470, 15], [1180, 520, 9], [700, 650, 14], [820, 610, 9],
        [960, 690, 12], [1080, 630, 10], [1160, 690, 14],
        [760, 760, 8], [900, 820, 12], [1030, 790, 8]
    ];

    var networkLines = [];
    var edges = [
        [0, 1], [1, 2], [2, 3], [3, 4], [0, 5], [0, 6], [1, 6],
        [2, 7], [3, 8], [4, 8], [4, 9], [5, 6], [5, 10],
        [6, 7], [6, 10], [6, 11], [7, 8], [7, 11], [7, 12],
        [8, 9], [8, 12], [8, 13], [9, 14], [10, 11], [10, 15],
        [11, 12], [11, 15], [11, 16], [12, 13], [12, 16], [12, 17],
        [13, 14], [13, 17], [14, 17], [15, 16], [16, 17]
    ];

    for (var ei = 0; ei < edges.length; ei++) {
        var first = nodeData[edges[ei][0]];
        var second = nodeData[edges[ei][1]];
        var line = addShapeLine(
            mainComp,
            "21_LINE_" + (ei + 1),
            [first[0], first[1]],
            [second[0], second[1]],
            [0.32, 0.55, 1],
            2,
            folders.network
        );
        line.blendingMode = BlendingMode.ADD;
        line.property("ADBE Transform Group").property("ADBE Opacity").setValue(45);
        networkLines.push(line);
    }

    var nodeLayers = [];
    for (var ni = 0; ni < nodeData.length; ni++) {
        var node = nodeData[ni];
        var nodeLayer = addEllipse(
            mainComp,
            "22_NODE_" + (ni + 1),
            [node[0], node[1]],
            node[2],
            [0.5, 0.72, 1],
            folders.network
        );
        nodeLayer.blendingMode = BlendingMode.ADD;
        nodeLayer.property("ADBE Transform Group").property("ADBE Opacity").setValue(82);
        var nodeGlow = addGlow(nodeLayer, 18, 1.8);

        var osc = "(Math.sin(time * " + (2 + (ni % 5) * 0.25) +
            " + " + ni + ") * 8)";
        nodeLayer.property("ADBE Transform Group").property("ADBE Position").expression =
            "var p = [" + node[0] + "," + node[1] + "]; p + [" + osc + "," + osc + "*0.5];";

        nodeLayer.property("ADBE Transform Group").property("ADBE Scale").expression =
            "var trigger = thisComp.layer(\"00_CONTROLS\").effect(\"Notification Trigger\")(\"Slider\");" +
            "var burst = linear(time, trigger, trigger + 2, 100, 155);" +
            "burst = ease(time, trigger, trigger + 2, 100, 155);" +
            "[burst, burst];";
        nodeLayers.push(nodeLayer);
    }

    for (var li = 0; li < networkLines.length; li++) {
        networkLines[li].property("ADBE Transform Group").property("ADBE Opacity").expression =
            "var trigger = thisComp.layer(\"00_CONTROLS\").effect(\"Notification Trigger\")(\"Slider\");" +
            "var intensity = 45 + linear(time, trigger, trigger + 2, 0, 55);" +
            "intensity;";
    }

    // 30 - Notification
    var notification = mainComp.layers.addShape();
    notification.name = "30_NOTIFICATION";
    moveSourceToFolder(notification, folders.notification);

    var notificationContent = notification.property("ADBE Root Vectors Group");
    var cardGroup = notificationContent.addProperty("ADBE Vector Group");
    var cardContents = cardGroup.property("ADBE Vectors Group");
    var cardRect = cardContents.addProperty("ADBE Vector Shape - Rect");
    cardRect.property("Size").setValue([430, 150]);
    cardRect.property("Position").setValue([0, 0]);
    cardRect.property("Roundness").setValue(28);

    var cardFill = cardContents.addProperty("ADBE Vector Graphic - Fill");
    cardFill.property("ADBE Vector Fill Color").setValue([0.055, 0.055, 0.12]);
    cardFill.property("ADBE Vector Fill Opacity").setValue(92);

    var cardStroke = cardContents.addProperty("ADBE Vector Graphic - Stroke");
    cardStroke.property("ADBE Vector Stroke Color").setValue([0.75, 0.42, 1]);
    cardStroke.property("ADBE Vector Stroke Width").setValue(3);

    notification.property("ADBE Transform Group").property("ADBE Position").setValue([1520, 180]);
    notification.property("ADBE Transform Group").property("ADBE Scale").setValue([0, 0]);

    notification.property("ADBE Transform Group").property("ADBE Scale").expression =
        "var trigger = thisComp.layer(\"00_CONTROLS\").effect(\"Notification Trigger\")(\"Slider\");" +
        "var s = ease(time, trigger, trigger + 0.8, 0, 100);" +
        "if (time > trigger + 0.8) s = 100 + Math.sin((time - trigger) * 2) * 1.5;" +
        "[s, s];";
    notification.property("ADBE Transform Group").property("ADBE Opacity").expression =
        "var trigger = thisComp.layer(\"00_CONTROLS\").effect(\"Notification Trigger\")(\"Slider\");" +
        "ease(time, trigger, trigger + 0.45, 0, 100);";
    addGlow(notification, 28, 1.7);

    var notificationText = mainComp.layers.addText();
    notificationText.name = "31_NOTIFICATION_TEXT";
    moveSourceToFolder(notificationText, folders.notification);
    var textProp = notificationText.property("Source Text");
    var textDoc = textProp.value;
    textDoc.text = "Beyin uyarisi\nOdaklanma kesildi";
    textDoc.fontSize = 32;
    textDoc.fillColor = [0.88, 0.82, 1];
    textDoc.applyFill = true;
    textDoc.justification = ParagraphJustification.LEFT_JUSTIFY;
    textProp.setValue(textDoc);
    notificationText.property("ADBE Transform Group").property("ADBE Position").setValue([1520, 180]);
    notificationText.property("ADBE Transform Group").property("ADBE Anchor Point").setValue([0, 0]);
    notificationText.property("ADBE Transform Group").property("ADBE Scale").setValue([100, 100]);
    notificationText.property("ADBE Transform Group").property("ADBE Opacity").expression =
        "var trigger = thisComp.layer(\"00_CONTROLS\").effect(\"Notification Trigger\")(\"Slider\");" +
        "ease(time, trigger + 0.15, trigger + 0.75, 0, 100);";

    // Notification pulse rings
    for (var ri = 0; ri < 3; ri++) {
        var ring = addEllipse(
            mainComp,
            "32_NOTIFICATION_RING_" + (ri + 1),
            [1520, 180],
            90 + ri * 22,
            [0.75, 0.25, 1],
            folders.notification
        );
        ring.property("ADBE Transform Group").property("ADBE Scale").setValue([100, 100]);
        ring.property("ADBE Transform Group").property("ADBE Opacity").expression =
            "var trigger = thisComp.layer(\"00_CONTROLS\").effect(\"Notification Trigger\")(\"Slider\");" +
            "var delay = " + ri + " * 0.18;" +
            "var fade = linear(time, trigger + delay, trigger + delay + 1.6, 55, 0);" +
            "fade;";
        ring.property("ADBE Transform Group").property("ADBE Scale").expression =
            "var trigger = thisComp.layer(\"00_CONTROLS\").effect(\"Notification Trigger\")(\"Slider\");" +
            "var delay = " + ri + " * 0.18;" +
            "var s = ease(time, trigger + delay, trigger + delay + 1.6, 50, 220);" +
            "[s, s];";
        ring.blendingMode = BlendingMode.ADD;
        addGlow(ring, 25, 1.8);
    }

    // 40 - Native particle system
    var particles = mainComp.layers.addSolid(
        [1, 1, 1],
        "40_CC_PARTICLE_WORLD",
        width,
        height,
        1,
        duration
    );
    moveSourceToFolder(particles, folders.particles);
    particles.blendingMode = BlendingMode.ADD;

    var particleEffect;
    try {
        particleEffect = particles.property("Effects").addProperty("CC Particle World");
    } catch (e) {
        particleEffect = particles.property("Effects").addProperty("ADBE Particle Systems II");
    }

    particleEffect.property("Birth Rate").setValue(1.5);
    particleEffect.property("Longevity").setValue(2.5);
    particleEffect.property("Radius X").setValue(280);
    particleEffect.property("Radius Y").setValue(280);
    particleEffect.property("Radius Z").setValue(280);

    particleEffect.property("Birth Rate").expression =
        "var trigger = thisComp.layer(\"00_CONTROLS\").effect(\"Notification Trigger\")(\"Slider\");" +
        "linear(time, trigger - 0.2, trigger, 1.5, 12);";

    particleEffect.property("Longevity").expression =
        "var trigger = thisComp.layer(\"00_CONTROLS\").effect(\"Notification Trigger\")(\"Slider\");" +
        "ease(time, trigger, trigger + 3, 1.5, 4);";

    // 50 - Focus beam and distortion
    var focusBeam = mainComp.layers.addShape();
    focusBeam.name = "50_FOCUS_BEAM";
    moveSourceToFolder(focusBeam, folders.focus);
    focusBeam.blendingMode = BlendingMode.ADD;

    var focusContents = focusBeam.property("ADBE Root Vectors Group");
    var focusGroup = focusContents.addProperty("ADBE Vector Group");
    var focusVectors = focusGroup.property("ADBE Vectors Group");
    var focusPath = focusVectors.addProperty("ADBE Vector Shape - Group");
    var focusStroke = focusVectors.addProperty("ADBE Vector Graphic - Stroke");

    var focusShape = new Shape();
    focusShape.vertices = [[0, 540], [1920, 540]];
    focusShape.closed = false;
    focusPath.property("Path").setValue(focusShape);
    focusStroke.property("ADBE Vector Stroke Color").setValue([0.55, 0.88, 1]);
    focusStroke.property("ADBE Vector Stroke Width").setValue(26);
    focusStroke.property("ADBE Vector Stroke Opacity").setValue(42);
    addGlow(focusBeam, 45, 2);

    var displacement = focusBeam.property("Effects").addProperty("ADBE Turbulent Displace");
    displacement.property("ADBE Turbulent Displace-0006").setValue(2);
    displacement.property("ADBE Turbulent Displace-0008").setValue(1);

    displacement.property("ADBE Turbulent Displace-0006").expression =
        "var trigger = thisComp.layer(\"00_CONTROLS\").effect(\"Notification Trigger\")(\"Slider\");" +
        "ease(time, trigger, trigger + 5, 2, 28);";
    displacement.property("ADBE Turbulent Displace-0008").expression =
        "time * 70;";

    // 60 - Camera
    var camera = mainComp.layers.addCamera("60_CAMERA", [960, 540]);
    moveSourceToFolder(camera, folders.camera);
    camera.property("ADBE Transform Group").property("ADBE Position").expression =
        "var trigger = thisComp.layer(\"00_CONTROLS\").effect(\"Notification Trigger\")(\"Slider\");" +
        "var shake = (time > trigger) ? wiggle(8, 12) : wiggle(1.2, 3);" +
        "[960 + shake[0], 540 + shake[1], -1450];";
    camera.property("ADBE Camera Options Group").property("Zoom").setValue(1450);

    // Add a master color adjustment
    var adjustment = mainComp.layers.addSolid([1, 1, 1], "70_COLOR_GRADING", width, height, 1, duration);
    moveSourceToFolder(adjustment, folders.background);
    adjustment.adjustmentLayer = true;

    var tint = adjustment.property("Effects").addProperty("ADBE Tint");
    tint.property("ADBE Tint-0002").setValue([0.15, 0.05, 0.35]);
    tint.property("ADBE Tint-0003").setValue(25);

    mainComp.openInViewer();
    app.endUndoGroup();

    alert(
        "Kompozisyon olusturuldu:\n" +
        mainComp.name +
        "\n\nOnce 00_CONTROLS katmanini, sonra 40_CC_PARTICLE_WORLD'yi kontrol edin."
    );
})();
