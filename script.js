// =======================================
// 이미지 & 텍스트 합성 도구
// Refactoring Version
// Script 1/3
// =======================================



// =======================================
// DOM Elements
// =======================================

const canvas =
    document.getElementById("previewCanvas");

const ctx =
    canvas.getContext("2d");



const imageUpload =
    document.getElementById("imageUpload");


const fileMessage =
    document.getElementById("fileMessage");



const textInput =
    document.getElementById("textInput");


const textCounter =
    document.getElementById("textCounter");


const fontSizeInput =
    document.getElementById("fontSize");


const fontSizeValue =
    document.getElementById("fontSizeValue");


const fontColorInput =
    document.getElementById("fontColor");



const downloadPng =
    document.getElementById("downloadPng");


const downloadJpeg =
    document.getElementById("downloadJpeg");



const ratioButtons = {

    "1:1":
        document.getElementById("ratio1to1"),

    "4:5":
        document.getElementById("ratio4to5"),

    "9:16":
        document.getElementById("ratio9to16")

};





// Template

const templateNameInput =
    document.getElementById("templateName");


const saveTemplateButton =
    document.getElementById("saveTemplate");


const loadTemplateButton =
    document.getElementById("loadTemplate");


const updateTemplateButton =
    document.getElementById("updateTemplate");


const deleteTemplateButton =
    document.getElementById("deleteTemplate");


const templateList =
    document.getElementById("templateList");




// JSON

const exportJsonButton =
    document.getElementById("exportJson");


const jsonUpload =
    document.getElementById("jsonUpload");


const jsonMessage =
    document.getElementById("jsonMessage");






// =======================================
// Editor State
// =======================================

const editorState = {


    version: 1,


    image: null,


    fileName: "",



    text: "",



    textX: 0.5,


    textY: 0.5,

    textLayout: null,



    fontSize: 40,


    fontColor: "#ffffff",



    ratio: "1:1",



    textSelected: false


};






// =======================================
// Template State
// =======================================


let templates = [];


let selectedTemplateId = null;





// =======================================
// Drag State
// =======================================


let isDragging = false;

let dragOffsetX = 0;
let dragOffsetY = 0;







// =======================================
// Validation
// =======================================


const LIMIT = {


    maxTextLength: 500,


    maxFileSize:
        10 * 1024 * 1024,


    minFontSize: 10,


    maxFontSize: 120


};







function showMessage(element, message, type){


    element.textContent = message;


    element.classList.remove(
        "message-success",
        "message-error"
    );



    if(type === "success"){

        element.classList.add(
            "message-success"
        );

    }



    if(type === "error"){

        element.classList.add(
            "message-error"
        );

    }


}







// =======================================
// Image Upload
// =======================================


imageUpload.addEventListener(
    "change",
    handleImageUpload
);




function handleImageUpload(event){


    const file =
        event.target.files[0];



    if(!file){

        return;

    }




    const allowedTypes = [

        "image/png",

        "image/jpeg"

    ];





    if(
        !allowedTypes.includes(file.type)
    ){

        showMessage(
            fileMessage,
            "PNG 또는 JPEG 파일만 가능합니다.",
            "error"
        );


        imageUpload.value = "";

        return;

    }






    if(
        file.size > LIMIT.maxFileSize
    ){


        showMessage(
            fileMessage,
            "10MB 이하 이미지만 사용할 수 있습니다.",
            "error"
        );


        imageUpload.value = "";

        return;

    }






    const reader =
        new FileReader();




    reader.onload = function(e){


        const img =
            new Image();




        img.onload = function(){


            editorState.image =
                img;


            editorState.fileName =
                file.name;



            render();


            showMessage(
                fileMessage,
                "이미지를 불러왔습니다.",
                "success"
            );


        };



        img.src =
            e.target.result;


    };




    reader.readAsDataURL(file);


}






// =======================================
// Text Input
// =======================================


textInput.addEventListener(
    "input",
    updateText
);




function updateText(){


    const value =
        textInput.value;



    if(
        value.length >
        LIMIT.maxTextLength
    ){

        textInput.value =
            value.substring(
                0,
                LIMIT.maxTextLength
            );

    }




    editorState.text =
        textInput.value;



    textCounter.textContent =
        `${editorState.text.length} / ${LIMIT.maxTextLength}`;



    render();


}






// =======================================
// Font Control
// =======================================


fontSizeInput.addEventListener(
    "input",
    function(){


        let size =
            Number(fontSizeInput.value);



        size =
            Math.min(
                Math.max(
                    size,
                    LIMIT.minFontSize
                ),
                LIMIT.maxFontSize
            );



        editorState.fontSize =
            size;



        fontSizeValue.textContent =
            `${size}px`;



        render();


    }
);






fontColorInput.addEventListener(
    "input",
    function(){


        editorState.fontColor =
            fontColorInput.value;



        render();


    }
);





// =======================================
// Canvas Render Entry
// =======================================


function render(){


    renderCanvas(

        ctx,

        canvas.width,

        canvas.height,

        true

    );


}






// =======================================
// Canvas Rendering
// =======================================


function renderCanvas(
    context,
    width,
    height,
    showSelection = false
){


    context.clearRect(
        0,
        0,
        width,
        height
    );



    drawBackgroundImage(
        context,
        width,
        height
    );



    drawText(
        context,
        width,
        height
    );



    if(showSelection){


        drawSelectionBox(
            context,
            width,
            height
        );


    }


}
// =======================================
// script.js 2/3
// Rendering + Drag + Ratio + Download
// =======================================



// =======================================
// Image Rendering
// =======================================


function drawBackgroundImage(
    context,
    width,
    height
){


    const img =
        editorState.image;



    if(!img){

        return;

    }




    const rect =
        getImageRect(
            width,
            height
        );




    context.drawImage(

        img,

        rect.x,

        rect.y,

        rect.width,

        rect.height

    );


}






function getImageRect(
    canvasWidth,
    canvasHeight
){


    const img =
        editorState.image;



    if(!img){

        return null;

    }




    const scale =
        Math.max(

            canvasWidth / img.width,

            canvasHeight / img.height

        );




    const width =
        img.width * scale;



    const height =
        img.height * scale;




    return {


        x:
            (canvasWidth - width) / 2,


        y:
            (canvasHeight - height) / 2,


        width,


        height


    };


}








// =======================================
// Text Rendering
// =======================================


function drawText(
    context,
    width,
    height
){


    if(!editorState.text){

        return;

    }




    const imageRect =
        getImageRect(
            width,
            height
        );



    if(!imageRect){

        return;

    }




    const x =
        imageRect.x +
        editorState.textX *
        imageRect.width;



    const y =
        imageRect.y +
        editorState.textY *
        imageRect.height;




    const fontSize =
        editorState.fontSize *
        (
            imageRect.height /
            canvas.height
        );





    context.font =
        `${fontSize}px "Noto Sans KR", sans-serif`;



    context.fillStyle =
        editorState.fontColor;



    context.textAlign =
        "center";



    context.textBaseline =
        "middle";




    const layout =

    drawWrappedText(

        context,

        editorState.text,

        x,

        y,

        imageRect.width * 0.8,

        fontSize * 1.3

    );

if (context === ctx) {

    editorState.textLayout = layout;

}
console.log(editorState.textLayout);

}




// =======================================
// 텍스트 레이아웃 계산
// =======================================

function calculateTextLayout(
    context,
    text,
    x,
    y,
    maxWidth,
    lineHeight
) {

    const paragraphs = text.split("\n");

    const lines = [];

    let maxLineWidth = 0;

    for (const paragraph of paragraphs) {

        if (paragraph === "") {

            lines.push({
                text: "",
                width: 0
            });

            continue;
        }

        let line = "";

        for (const char of paragraph) {

            const testLine = line + char;

            const width =
                context.measureText(testLine).width;

            if (
                width > maxWidth &&
                line !== ""
            ) {

                const lineWidth =
                    context.measureText(line).width;

                lines.push({

                    text: line,

                    width: lineWidth

                });

                maxLineWidth = Math.max(
                    maxLineWidth,
                    lineWidth
                );

                line = char;

            }

            else {

                line = testLine;

            }

        }

        if (line !== "") {

            const lineWidth =
                context.measureText(line).width;

            lines.push({

                text: line,

                width: lineWidth

            });

            maxLineWidth = Math.max(
                maxLineWidth,
                lineWidth
            );

        }

    }

    const totalHeight =
        lines.length * lineHeight;

    let currentY =
        y -
        totalHeight / 2 +
        lineHeight / 2;

    for (const line of lines) {

        line.x = x;

        line.y = currentY;

        currentY += lineHeight;

    }

    return {

        lines,

        maxWidth: maxLineWidth,

        totalHeight,

        left:
            x - maxLineWidth / 2,

        right:
            x + maxLineWidth / 2,

        top:
            y - totalHeight / 2,

        bottom:
            y + totalHeight / 2

    };

}

// =======================================
// 여러 줄 텍스트 출력
// =======================================

function drawWrappedText(

    context,

    text,

    x,

    y,

    maxWidth,

    lineHeight

) {

    const layout =

        calculateTextLayout(

            context,

            text,

            x,

            y,

            maxWidth,

            lineHeight

        );

    for (const line of layout.lines) {

        context.fillText(

            line.text,

            line.x,

            line.y

        );

    }

    return layout;

}






// =======================================
// Selection Box
// =======================================


// =======================================
// 텍스트 선택 박스
// =======================================

function drawSelectionBox(
    context,
    width,
    height
) {

    if (!editorState.textSelected) {

        return;

    }

    const layout =
        editorState.textLayout;

    if (!layout) {

        return;

    }

    const padding = 10;

    context.strokeStyle = "#3b82f6";

    context.lineWidth = 2;

    context.strokeRect(

        layout.left - padding,

        layout.top - padding,

        layout.maxWidth + padding * 2,

        layout.totalHeight + padding * 2

    );

}







// =======================================
// Canvas Drag System
// =======================================


canvas.addEventListener(
    "mousedown",
    startDrag
);



canvas.addEventListener(
    "mousemove",
    moveDrag
);



canvas.addEventListener(
    "mouseup",
    stopDrag
);



canvas.addEventListener(
    "mouseleave",
    stopDrag
);






function startDrag(event){


    const mouse =
        getMousePosition(event);



    if(
        isTextClicked(
            mouse.x,
            mouse.y
        )
    ){


        editorState.textSelected =
            true;


        isDragging =
            true;


    }

    else{


        editorState.textSelected =
            false;


    }



    render();


}






function moveDrag(event){


    if(!isDragging){

        return;

    }




    const mouse =
        getMousePosition(event);



    const rect =
        getImageRect(
            canvas.width,
            canvas.height
        );



    const centerX =
        mouse.x -
        dragOffsetX;

    const centerY =
        mouse.y -
        dragOffsetY;

    editorState.textX =
        (centerX - rect.x)
        /
        rect.width;

    editorState.textY =
        (centerY - rect.y)
        /
        rect.height;



    editorState.textX =
        clamp(
            editorState.textX,
            0,
            1
        );



    editorState.textY =
        clamp(
            editorState.textY,
            0,
            1
        );




    render();


}






function stopDrag(){


    isDragging = false;


}






function getMousePosition(event){


    const rect =
        canvas.getBoundingClientRect();



    return {


        x:
        (
            event.clientX -
            rect.left
        )
        *
        canvas.width /
        rect.width,



        y:
        (
            event.clientY -
            rect.top
        )
        *
        canvas.height /
        rect.height


    };


}






// =======================================
// 텍스트 클릭 여부 검사
// =======================================

function isTextClicked(mouseX, mouseY) {

    const layout =
        editorState.textLayout;

    if (!layout) {

        return false;

    }

    const padding = 10;

    const lineHeight =
        layout.totalHeight /
        layout.lines.length;

    for (const line of layout.lines) {

        const left =
            line.x -
            line.width / 2 -
            padding;

        const right =
            line.x +
            line.width / 2 +
            padding;

        const top =
            line.y -
            lineHeight / 2 -
            padding;

        const bottom =
            line.y +
            lineHeight / 2 +
            padding;

        if (

            mouseX >= left &&
            mouseX <= right &&
            mouseY >= top &&
            mouseY <= bottom

        ) {

            return true;

        }

    }

    return false;

}





function clamp(
    value,
    min,
    max
){

    return Math.min(
        Math.max(value,min),
        max
    );

}








// =======================================
// Ratio System
// =======================================


Object.keys(ratioButtons)
.forEach(ratio => {


    ratioButtons[ratio]
    .addEventListener(
        "click",
        () => {

            setCanvasRatio(ratio);

        }
    );


});






function setCanvasRatio(ratio){


    editorState.ratio =
        ratio;



    const sizes = {


        "1:1":
        [600,600],


        "4:5":
        [600,750],


        "9:16":
        [600,1067]


    };



    canvas.width =
        sizes[ratio][0];


    canvas.height =
        sizes[ratio][1];



    render();


}






// =======================================
// Download
// =======================================


downloadPng.addEventListener(
    "click",
    () => downloadImage("png")
);



downloadJpeg.addEventListener(
    "click",
    () => downloadImage("jpeg")
);




function downloadImage(type){


    if(!editorState.image){

        alert(
            "이미지를 먼저 업로드하세요."
        );

        return;

    }



    const output = {


        "1:1":
        [800,800],


        "4:5":
        [800,1000],


        "9:16":
        [900,1600]


    };



    const size =
        output[editorState.ratio];



    const exportCanvas =
        document.createElement("canvas");



    exportCanvas.width =
        size[0];



    exportCanvas.height =
        size[1];



    const exportCtx =
        exportCanvas.getContext("2d");



    renderCanvas(

        exportCtx,

        size[0],

        size[1],

        false

    );



    exportCanvas.toBlob(blob => {


        const url =
            URL.createObjectURL(blob);



        const link =
            document.createElement("a");



        link.href =
            url;



        link.download =
            `image-result.${type === "png" ? "png":"jpeg"}`;



        link.click();



        URL.revokeObjectURL(url);


    },


    type === "png"
    ?
    "image/png"
    :
    "image/jpeg"


    );


}
// =======================================
// script.js 3/3
// Template + JSON + Init
// =======================================




// =======================================
// Template System
// =======================================


saveTemplateButton.addEventListener(
    "click",
    saveTemplate
);



loadTemplateButton.addEventListener(
    "click",
    loadSelectedTemplate
);



updateTemplateButton.addEventListener(
    "click",
    updateTemplate
);



deleteTemplateButton.addEventListener(
    "click",
    deleteTemplate
);






function saveTemplate(){


    const name =
        templateNameInput.value.trim();



    if(!name){

        alert(
            "템플릿 이름을 입력하세요."
        );

        return;

    }



    const template = {


        id:
            crypto.randomUUID(),


        name,


        text:
            editorState.text,


        textX:
            editorState.textX,


        textY:
            editorState.textY,


        fontSize:
            editorState.fontSize,


        fontColor:
            editorState.fontColor,


        ratio:
            editorState.ratio,


        createdAt:
            new Date().toISOString()


    };




    templates.push(template);



    saveTemplates();



    renderTemplateList();



    templateNameInput.value = "";


}







function saveTemplates(){


    localStorage.setItem(

        "imageTextTemplates",

        JSON.stringify(
            templates
        )

    );


}






function loadTemplates(){


    const data =
        localStorage.getItem(
            "imageTextTemplates"
        );



    if(!data){

        return;

    }



    try{


        templates =
            JSON.parse(data);


    }

    catch(error){


        templates = [];


    }


}







function renderTemplateList(){


    templateList.innerHTML = "";



    templates.forEach(template => {



        const card =
            document.createElement(
                "div"
            );



        card.className =
            "template-card";



        const title =
            document.createElement(
                "span"
            );



        title.textContent =
            template.name;




        const selectButton =
            document.createElement(
                "button"
            );



        selectButton.textContent =
            "선택";



        selectButton.onclick =
            () => {


                selectedTemplateId =
                    template.id;


                alert(
                    "템플릿이 선택되었습니다."
                );


            };





        card.appendChild(title);

        card.appendChild(selectButton);



        templateList.appendChild(card);



    });


}







function loadSelectedTemplate(){


    const template =
        templates.find(

            item =>
            item.id === selectedTemplateId

        );



    if(!template){


        alert(
            "템플릿을 선택하세요."
        );


        return;


    }



    applyTemplate(template);


}







function applyTemplate(template) {

    editorState.text = template.text;

    editorState.textX = template.textX;

    editorState.textY = template.textY;

    editorState.fontSize = template.fontSize;

    editorState.fontColor = template.fontColor;

    editorState.ratio = template.ratio;


    // UI 동기화
    textInput.value = editorState.text;

    fontSizeInput.value = editorState.fontSize;

    fontSizeValue.textContent =
        `${editorState.fontSize}px`;

    fontColorInput.value = editorState.fontColor;


    setCanvasRatio(editorState.ratio);

    render();

}






function updateTemplate(){


    const template =
        templates.find(

            item =>
            item.id === selectedTemplateId

        );



    if(!template){

        alert(
            "수정할 템플릿을 선택하세요."
        );


        return;

    }



    template.text =
        editorState.text;



    template.textX =
        editorState.textX;



    template.textY =
        editorState.textY;



    template.fontSize =
        editorState.fontSize;



    template.fontColor =
        editorState.fontColor;



    template.ratio =
        editorState.ratio;




    saveTemplates();



    renderTemplateList();


}







function deleteTemplate(){


    templates =
        templates.filter(

            item =>
            item.id !== selectedTemplateId

        );



    selectedTemplateId =
        null;



    saveTemplates();



    renderTemplateList();


}







// =======================================
// JSON Export / Import
// =======================================


exportJsonButton.addEventListener(
    "click",
    exportJSON
);



jsonUpload.addEventListener(
    "change",
    importJSON
);







function createJSONData(){


    return {


        version:
            editorState.version,



        text:
            editorState.text,



        textX:
            editorState.textX,



        textY:
            editorState.textY,



        fontSize:
            editorState.fontSize,



        fontColor:
            editorState.fontColor,



        ratio:
            editorState.ratio



    };


}







function exportJSON(){


    const data =
        JSON.stringify(

            createJSONData(),

            null,

            4

        );



    const blob =
        new Blob(

            [
                data
            ],

            {
                type:
                "application/json"
            }

        );



    const url =
        URL.createObjectURL(blob);



    const link =
        document.createElement(
            "a"
        );



    link.href =
        url;



    link.download =
        "image-template.json";



    link.click();



    URL.revokeObjectURL(url);



}







function importJSON(event){


    const file =
        event.target.files[0];



    if(!file){

        return;

    }



    const reader =
        new FileReader();





    reader.onload =
    function(e){



        try{


            const data =
                JSON.parse(
                    e.target.result
                );



            validateJSON(data);



            editorState.text =
                data.text || "";



            editorState.textX =
                clamp(
                    Number(data.textX) || 0.5,
                    0,
                    1
                );



            editorState.textY =
                clamp(
                    Number(data.textY) || 0.5,
                    0,
                    1
                );



            editorState.fontSize =
                clamp(
                    Number(data.fontSize) || 40,
                    LIMIT.minFontSize,
                    LIMIT.maxFontSize
                );



            editorState.fontColor =
                data.fontColor || "#ffffff";



            setCanvasRatio(
                data.ratio || "1:1"
            );



            textInput.value =
                editorState.text;



            fontSizeInput.value =
                editorState.fontSize;



            fontColorInput.value =
                editorState.fontColor;



            render();



            showMessage(
                jsonMessage,
                "JSON을 불러왔습니다.",
                "success"
            );



        }

        catch(error){



            showMessage(
                jsonMessage,
                "잘못된 JSON 파일입니다.",
                "error"
            );


        }


    };



    reader.readAsText(file);


}







function validateJSON(data){


    // ================================
    // 1. 기본 객체 검사
    // ================================

    if(
        typeof data !== "object" ||
        data === null ||
        Array.isArray(data)
    ){

        throw new Error(
            "JSON 형식이 올바르지 않습니다."
        );

    }





    // ================================
    // 2. 필수 항목 검사
    // ================================

    const requiredFields = [

        "text",

        "textX",

        "textY",

        "fontSize",

        "fontColor",

        "ratio"

    ];



    const missingFields =
        requiredFields.filter(

            field =>
            !(field in data)

        );




    if(
        missingFields.length > 0
    ){

        throw new Error(

            `필수 항목이 없습니다: ${missingFields.join(", ")}`

        );

    }







    // ================================
    // 3. 데이터 타입 검사
    // ================================


    if(
        typeof data.text !== "string"
    ){

        throw new Error(
            "text 값은 문자열이어야 합니다."
        );

    }




    if(
        typeof data.textX !== "number" ||
        typeof data.textY !== "number"
    ){

        throw new Error(
            "텍스트 위치 값이 올바르지 않습니다."
        );

    }





    if(
        typeof data.fontSize !== "number"
    ){

        throw new Error(
            "fontSize 값이 올바르지 않습니다."
        );

    }





    if(
        typeof data.fontColor !== "string"
    ){

        throw new Error(
            "fontColor 값이 올바르지 않습니다."
        );

    }





    if(
        ![
            "1:1",
            "4:5",
            "9:16"

        ].includes(data.ratio)

    ){

        throw new Error(
            "지원하지 않는 화면비입니다."
        );

    }





    // ================================
    // 4. 범위 검사
    // ================================


    if(
        data.textX < 0 ||
        data.textX > 1 ||
        data.textY < 0 ||
        data.textY > 1
    ){

        throw new Error(
            "텍스트 위치 범위가 올바르지 않습니다."
        );

    }





    if(
        data.fontSize < LIMIT.minFontSize ||
        data.fontSize > LIMIT.maxFontSize
    ){

        throw new Error(
            "글자 크기 범위를 벗어났습니다."
        );

    }


}







// =======================================
// Initial Start
// =======================================


setCanvasRatio(
    "1:1"
);



loadTemplates();


renderTemplateList();


render();