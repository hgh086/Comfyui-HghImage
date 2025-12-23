import { app } from "../../scripts/app.js";
import { api } from "../../scripts/api.js";

function imageDataToUrl(data) {
    return api.apiURL(`/view?filename=${encodeURIComponent(data.filename)}&type=${data.type}&subfolder=${data.subfolder}${app.getPreviewFormatParam()}${app.getRandParam()}`);
}

app.registerExtension({
    name: "HGH.ImageComparer",
    loadedGraphNode: function(node, app) {
      if (node.type === "Image Comparer") {
        console.log("HGH Image Comparer Load");
        let img1loaded = false;
        let img2loaded = false;
        let img1 = new Image();
        img1.onload = function() { img1loaded = true};
        let img2 = new Image();
        img2.onload = function() { img2loaded = true};
        let splitpos = 10;
        // onMouseDown
        const onMouseDown = node.onMouseDown;
        node.onMouseDown = function(e) {
          onMouseDown ?.apply(node, arguments);
          //console.log("onMouseDown ---------- call");
        };
        // onMouseEnter
        const onMouseEnter = node.onMouseEnter;
        node.onMouseEnter = function(e) {
          onMouseEnter ?.apply(node, arguments);
          //console.log("onMouseEnter ---------- call");
        };
        // onMouseLeave
        const onMouseLeave = node.onMouseLeave;
        node.onMouseLeave = function(e) {
          onMouseLeave ?.apply(node, arguments);
          //console.log("onMouseLeave ---------- call");
        };
        // onMouseMove
        const onMouseMove = node.onMouseMove;
        node.onMouseMove = function(e, pos, canvas) {
          onMouseMove ?.apply(node, arguments);
          if ((pos[0] > 10) && (pos[0] < (node._size[0] - 10))) {
            splitpos = pos[0];
          }
        };
        // onExecuted
        const onExecuted = node.onExecuted;
        node.onExecuted = function(out) {
          onExecuted ?.apply(node, arguments);
          if ((out.a_images.length > 0) && (out.b_images.length > 0)) {
            img1.src = imageDataToUrl(out.a_images[0]);
            img2.src = imageDataToUrl(out.b_images[0]);
          } else {
            img1loaded = false;
            img2loaded = false;
          }
        };
        // onDrawBackground
        const onDrawBackground = node.onDrawBackground;
        node.onDrawBackground = function(ctx) {
          onDrawBackground ?.apply(node, arguments);
          //console.log("onDrawBackground ---------- call");
          drawCompareImage(ctx, node);
        };
        const drawCompareImage = function(ctx, nodedata) {
          let edgeTop = 50;
          let edgeOth = 10;
          let boxW = nodedata._size[0] - edgeOth * 2;
          let boxH = nodedata._size[1] - edgeTop - edgeOth;
          let splitposi = Math.floor(splitpos);
          ctx.fillStyle = 'rgb(0, 0, 0)';
          ctx.fillRect(edgeOth, edgeTop, boxW, boxH);
          if (img1loaded && img2loaded) {
            //console.log(img1.naturalWidth, img1.naturalHeight, img2.naturalWidth, img2.naturalHeight);
            let adjW1 = boxW;
            let adjH1 = (img1.naturalHeight * adjW1) / img1.naturalWidth ;
            if (adjH1 > boxH) {
              adjH1 = boxH;
              adjW1 = (img1.naturalWidth * adjH1) / img1.naturalHeight;
            }
            let adjW2 = boxW;
            let adjH2 = (img2.naturalHeight * adjW2) / img2.naturalWidth ;
            if (adjH2 > boxH) {
              adjH2 = boxH;
              adjW2 = (img2.naturalWidth * adjH2) / img2.naturalHeight;
            }
            // draw image a to left
            let imgposx1 = Math.floor(edgeOth + (boxW - adjW1) / 2);
            let imgposy1 = Math.floor(edgeTop + (boxH - adjH1) / 2);
            if ((splitposi > imgposx1) && (splitposi < (imgposx1 + boxW))) {
              // splitor in image a
              let boxpartw1 = splitposi - imgposx1;
              let imgpartw1 = Math.floor((boxpartw1 * img1.naturalWidth) / adjW1);
              ctx.drawImage(img1, 0, 0, imgpartw1, img1.naturalHeight,imgposx1, imgposy1, boxpartw1, adjH1);
            } else if (splitposi >= (imgposx1 + boxW)) {
              // splitor out image a in right
              ctx.drawImage(img1, imgposx1, imgposy1, adjW1, adjH1);
            }
            // draw image b to right
            let imgposx2 = Math.floor(edgeOth + (boxW - adjW2) / 2);
            let imgposy2 = Math.floor(edgeTop + (boxH - adjH2) / 2);
            if (splitposi <= imgposx2) {
              // splitor out image b in left
              ctx.drawImage(img2, imgposx2, imgposy2, adjW2, adjH2);
            } else if ((splitposi > imgposx2) && (splitposi < (imgposx2 + boxW))) {
              // splitor in image b
              let boxpartw2 = imgposx2 + adjW2 - splitposi;
              let imgpartw2 = Math.floor((boxpartw2 * img2.naturalWidth) / adjW2);
              ctx.drawImage(img2, img2.naturalWidth - imgpartw2, 0, imgpartw2, img2.naturalHeight, splitposi, imgposy2, boxpartw2, adjH2);
            }
            //ctx.drawImage(img1, Math.floor(edgeOth + (boxW - adjW1) / 2), Math.floor(edgeTop + (boxH - adjH1) / 2), adjW1, adjH1);
            //ctx.drawImage(img2, Math.floor(edgeOth + (boxW - adjW2) / 2), Math.floor(edgeTop + (boxH - adjH2) / 2), adjW2, adjH2);
          }
          if ((splitposi > edgeOth) && (splitposi < (nodedata._size[0] - edgeOth))) {
            ctx.strokeStyle = "rgb(255, 255, 255)";
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(splitposi, Math.floor(edgeTop));
            ctx.lineTo(splitposi, Math.floor(edgeTop + boxH));
            ctx.closePath();
            ctx.stroke();
          }
        };
      }
    }
});