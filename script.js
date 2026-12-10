// =======================================
// 이미지 & 텍스트 합성 도구
// JavaScript
// Step 1 : 이미지 업로드 및 Canvas 표시
// =======================================


// =======================================
// Canvas 기본 설정
// =======================================

const canvas = document.getElementById("previewCanvas");
const ctx = canvas.getContext("2d");


// =======================================
// HTML 요소 가져오기
// =======================================

const imageUpload = document.getElementById("imageUpload");

const fileMessage = document.getElementById("fileMessage");

// =======================================
// 텍스트 편집 요소
// =======================================

const textInput = document.getElementById("textInput");

const fontSize = document.getElementById("fontSize");

const fontSizeValue = document.getElementById("fontSizeValue");

const fontColor = document.getElementById("fontColor");

// =======================================
// 다운로드 버튼
// =======================================

const downloadPng =
    document.getElementById("downloadPng");

const downloadJpeg =
    document.getElementById("downloadJpeg");
// =======================================
// 화면비 버튼
// =======================================

const ratio1to1 =
    document.getElementById("ratio1to1");

const ratio4to5 =
    document.getElementById("ratio4to5");

const ratio9to16 =
    document.getElementById("ratio9to16");

// =======================================
// 템플릿 관련 요소
// =======================================

const templateName =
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

// =======================================
// 현재 작업 데이터
// 이후 텍스트, 템플릿 기능에서 확장 예정
// =======================================

const editorState = {

    image: null,

    fileName: "",

    // 표시할 문구
    text: "",

    // 글자 위치
    textX: 0.5,
    textY: 0.5,

    // 글자 크기
    fontSize: 40,


    // 글자 색상
    fontColor: "#ffffff",

    textSelected: false,

    ratio: "1:1"
};

// =======================================
// 템플릿 데이터
// =======================================

let templates = [];

let selectedTemplateId = null;

// =======================================
// 드래그 상태
// =======================================

let isDragging = false;


// =======================================
// 이미지 업로드 이벤트
// =======================================

imageUpload.addEventListener("change", function(event) {


    const file = event.target.files[0];


    // 파일이 선택되지 않은 경우
    if (!file) {
        return;
    }



    // ===================================
    // 지원 형식 검사
    // PNG / JPEG만 허용
    // ===================================

    const allowedTypes = [

        "image/png",

        "image/jpeg"

    ];



    if (!allowedTypes.includes(file.type)) {


        fileMessage.textContent =
            "지원하지 않는 파일 형식입니다. PNG 또는 JPEG 파일만 가능합니다.";


        fileMessage.style.color = "red";


        // 중요:
        // 기존 이미지 데이터 유지
        // 잘못된 파일을 선택해도 초기화하지 않음

        imageUpload.value = "";

        return;

    }



    // ===================================
    // 정상 이미지 처리
    // ===================================

    const reader = new FileReader();



    reader.onload = function(e) {


        const img = new Image();



        img.onload = function() {


            // 기존 데이터 업데이트

            editorState.image = img;

            editorState.fileName = file.name;



            // Canvas 출력

            drawImage();



            fileMessage.textContent =
                "이미지를 성공적으로 불러왔습니다.";


            fileMessage.style.color = "green";


        };



        img.src = e.target.result;

    };



    reader.readAsDataURL(file);


});





// =======================================
// Canvas 이미지 그리기 함수
// =======================================

function drawImage() {

    if (!editorState.image) {

        return;

    }

    renderCanvas(

        ctx,

        canvas.width,

        canvas.height,

        true

    );

}
// 렌더링 함수 추가
// ==============================
// ==============================
function renderCanvas(
    context,
    width,
    height,
    showSelection = false
) {

    context.clearRect(
        0,
        0,
        width,
        height
    );

    drawBackgroundImageToContext(
        context,
        width,
        height
    );

    drawTextToContext(
        context,
        width,
        height
    );

    if (showSelection) {

        drawSelectionBoxToContext(
            context,
            width,
            height
        );

    }

}
// drawbackgorundimage 함수 생성
// =============================
// =============================
function drawBackgroundImage(img, x, y, width, height) {

    ctx.drawImage(
        img,
        x,
        y,
        width,
        height
    );

}
// =======================================
// Canvas에 이미지 출력
// =======================================

function drawBackgroundImageToContext(

    context,

    canvasWidth,

    canvasHeight

) {

    const img = editorState.image;

    if (!img) {

        return;

    }

    const rect = getImageRect(

        canvasWidth,

        canvasHeight

    );

    context.drawImage(

        img,

        rect.x,

        rect.y,

        rect.width,

        rect.height

    );

}
// drawImageRect 함수 생성
// ===============================
// ===============================
function getImageRect(canvasWidth, canvasHeight) {

    const img = editorState.image;

    if (!img) {

        return null;

    }

    const scale = Math.max(

        canvasWidth / img.width,

        canvasHeight / img.height

    );

    const width = img.width * scale;

    const height = img.height * scale;

    return {

        x: (canvasWidth - width) / 2,

        y: (canvasHeight - height) / 2,

        width,

        height

    };

}
// drawText 함수 생성
// ===============================
// ===============================
// drawText 함수 생성
// ===============================
// ===============================

function drawText() {

    if (!editorState.text) {

        return;

    }


    ctx.font =
        `${editorState.fontSize}px "Noto Sans KR", sans-serif`;


    ctx.fillStyle =
        editorState.fontColor;


    ctx.textAlign = "center";

    ctx.textBaseline = "middle";


    const maxWidth =
        canvas.width * 0.8;


    const lineHeight =
        editorState.fontSize * 1.3;


    drawWrappedText(

        ctx,

        editorState.text,

        editorState.textX,

        editorState.textY,

        maxWidth,

        lineHeight

    );

}
// =======================================
// Canvas에 텍스트 출력
// (미리보기 / 다운로드 공용)
// =======================================

function drawTextToContext(

    context,

    canvasWidth,

    canvasHeight

) {

    if (!editorState.text) {

        return;

    }

    const imageRect =
        getImageRect(
            canvasWidth,
            canvasHeight
        );

    const drawX =
        imageRect.x +
        editorState.textX *
        imageRect.width;

    const drawY =
        imageRect.y +
        editorState.textY *
        imageRect.height;

    const fontSize =
        editorState.fontSize *
        (imageRect.height / canvas.height);

    context.font =
        `${fontSize}px "Noto Sans KR", sans-serif`;

    context.fillStyle =
        editorState.fontColor;

    context.textAlign =
        "center";

    context.textBaseline =
        "middle";

    const maxWidth =
        imageRect.width * 0.8;

    const lineHeight =
        fontSize * 1.3;

    drawWrappedText(

        context,

        editorState.text,

        drawX,

        drawY,

        maxWidth,

        lineHeight

    );

}
// =======================================
// 여러 줄 텍스트 출력
// =======================================

// =======================================
// 여러 줄 텍스트 출력
// 한글/영문/이모지 자동 줄바꿈 지원
// =======================================
// =======================================
// 여러 줄 텍스트 출력
// 문단 가운데 정렬
// =======================================

function drawWrappedText(

    context,

    text,

    x,

    y,

    maxWidth,

    lineHeight

) {

    const paragraphs =
        text.split("\n");

    const lines = [];

    for (const paragraph of paragraphs) {

        if (paragraph === "") {

            lines.push("");

            continue;

        }

        let line = "";

        for (const char of paragraph) {

            const testLine =
                line + char;

            if (

                context.measureText(testLine).width >

                maxWidth &&

                line !== ""

            ) {

                lines.push(line);

                line = char;

            }

            else {

                line = testLine;

            }

        }

        if (line !== "") {

            lines.push(line);

        }

    }

    const totalHeight =

        (lines.length - 1) *

        lineHeight;

    let currentY =

        y -

        totalHeight / 2;

    for (const line of lines) {

        context.fillText(

            line,

            x,

            currentY

        );

        currentY +=

            lineHeight;

    }

}

// =======================================
// 텍스트 선택 박스
// =======================================

function drawSelectionBox() {

    if (!editorState.textSelected) {

        return;

    }

    if (!editorState.text) {

        return;

    }

    ctx.font =
        `${editorState.fontSize}px "Noto Sans KR", sans-serif`;

    const textWidth =
        ctx.measureText(editorState.text).width;

    const padding = 10;

    const boxWidth =
        textWidth + padding * 2;

    const boxHeight =
        editorState.fontSize + padding * 2;

    ctx.strokeStyle = "#3b82f6";

    ctx.lineWidth = 2;

    ctx.strokeRect(

        editorState.textX - boxWidth / 2,

        editorState.textY - boxHeight / 2,

        boxWidth,

        boxHeight

    );

    console.log("drawSelectionBox 실행");
}
// drawSelectionBoxToContext 함수 추가
// =================================
function drawSelectionBoxToContext(

    context,

    canvasWidth,

    canvasHeight

) {

    if (!editorState.textSelected || !editorState.text) {

        return;

    }

    const imageRect =
        getImageRect(
            canvasWidth,
            canvasHeight
        );

    const drawX =
        imageRect.x +
        editorState.textX *
        imageRect.width;

    const drawY =
        imageRect.y +
        editorState.textY *
        imageRect.height;

    const fontSize =
        editorState.fontSize *
        (imageRect.height / canvas.height);

    context.font =
        `${fontSize}px "Noto Sans KR", sans-serif`;

    const textWidth =
        context.measureText(
            editorState.text
        ).width;

    const padding = 10;

    context.strokeStyle =
        "#3b82f6";

    context.lineWidth = 2;

    context.strokeRect(

        drawX -
        (textWidth + padding * 2) / 2,

        drawY -
        (fontSize + padding * 2) / 2,

        textWidth +
        padding * 2,

        fontSize +
        padding * 2

    );

}
// =======================================
// 문구 입력 변경
// =======================================

textInput.addEventListener("input", function() {




    editorState.text = textInput.value;
    
    drawImage();

    console.log("drawImage 실행");

});




// =======================================
// 글자 크기 변경
// =======================================

fontSize.addEventListener("input", function() {


    editorState.fontSize =
        Number(fontSize.value);


    fontSizeValue.textContent =
        `${fontSize.value}px`;


    drawImage();


});




// =======================================
// 글자 색상 변경
// =======================================

fontColor.addEventListener("input", function() {


    editorState.fontColor =
        fontColor.value;


    drawImage();


});

// =======================================
// 이미지 다운로드
// =======================================
// PNG 다운로드

downloadPng.addEventListener("click", function () {

    downloadImage("png");

});


// JPEG 다운로드

downloadJpeg.addEventListener("click", function () {

    downloadImage("jpeg");

});
// =======================================
// 화면비 변경
// =======================================

ratio1to1.addEventListener("click", function () {

    setCanvasRatio("1:1");

});

ratio4to5.addEventListener("click", function () {

    setCanvasRatio("4:5");

});

ratio9to16.addEventListener("click", function () {

    setCanvasRatio("9:16");

});

// 마우스 드래그 구현 함수
// =======================================
// 마우스 누르기
// =======================================

canvas.addEventListener("mousedown", function (event) {

    const mouse =
        getCanvasMousePosition(event);

    if (

        isTextClicked(
            mouse.x,
            mouse.y
        )

    ) {

        editorState.textSelected = true;

        isDragging = true;

    }

    else {

        editorState.textSelected = false;

    }

    drawImage();

});
// =======================================
// 마우스 이동
// =======================================

canvas.addEventListener("mousemove", function (event) {

    if (!isDragging) {

        return;

    }

    const mouse =
        getCanvasMousePosition(event);

    const imageRect =
        getImageRect(
            canvas.width,
            canvas.height
        );

    editorState.textX =

        (mouse.x - imageRect.x) /

        imageRect.width;

    editorState.textY =

        (mouse.y - imageRect.y) /

        imageRect.height;

    drawImage();

});
// =======================================
// 마우스 떼기
// =======================================

canvas.addEventListener("mouseup", function () {

    isDragging = false;

});
// =======================================
// Canvas 밖으로 나감
// =======================================

canvas.addEventListener("mouseleave", function () {

    isDragging = false;

});
// 입력처리함수
// =============================
// =============================
function isTextClicked(mouseX, mouseY) {

    if (!editorState.text) {

        return false;

    }

    const imageRect =
        getImageRect(
            canvas.width,
            canvas.height
        );

    const drawX =
        imageRect.x +
        editorState.textX *
        imageRect.width;

    const drawY =
        imageRect.y +
        editorState.textY *
        imageRect.height;

    const fontSize =
        editorState.fontSize *
        (imageRect.height / canvas.height);

    ctx.font =
        `${fontSize}px "Noto Sans KR", sans-serif`;

    const textWidth =
        ctx.measureText(
            editorState.text
        ).width;

    return (

        mouseX >= drawX - textWidth / 2 &&
        mouseX <= drawX + textWidth / 2 &&
        mouseY >= drawY - fontSize / 2 &&
        mouseY <= drawY + fontSize / 2

    );

}

// 입력처리함수 2
// =======================================
// Canvas 좌표 계산
// =======================================

function getCanvasMousePosition(event) {

    const rect = canvas.getBoundingClientRect();

    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    return {

        x: (event.clientX - rect.left) * scaleX,

        y: (event.clientY - rect.top) * scaleY

    };

}

// =======================================
// Canvas 화면비 변경
// =======================================

function setCanvasRatio(ratio) {

    editorState.ratio = ratio;

    let previewWidth = 600;
    let previewHeight = 600;

    switch (ratio) {

        case "1:1":

            previewWidth = 600;
            previewHeight = 600;

            break;

        case "4:5":

            previewWidth = 600;
            previewHeight = 750;

            break;

        case "9:16":

            previewWidth = 600;
            previewHeight = 1067;

            break;

    }

    // 실제 Canvas 크기 변경
    canvas.width = previewWidth;
    canvas.height = previewHeight;

    drawImage();

}

setCanvasRatio("1:1");

// =======================================
// Canvas 이미지 다운로드
// =======================================

// =======================================
// 이미지 다운로드
// =======================================

function downloadImage(type) {


    // 비율별 출력 크기

    let outputWidth = 800;
    let outputHeight = 800;


    if (editorState.ratio === "4:5") {

        outputWidth = 800;
        outputHeight = 1000;

    }


    if (editorState.ratio === "9:16") {

        outputWidth = 900;
        outputHeight = 1600;

    }



    // 다운로드용 임시 Canvas

    const exportCanvas =
        document.createElement("canvas");


    const exportCtx =
        exportCanvas.getContext("2d");


    exportCanvas.width =
        outputWidth;


    exportCanvas.height =
        outputHeight;



    // ===============================
    // 이미지 그리기
    // ===============================

    const img = editorState.image;


    if (!img) {

        return;

    }
    
    renderCanvas(

        exportCtx,

        outputWidth,

        outputHeight,

        false

    );



    // ===============================
    // 저장
    // ===============================

    exportCanvas.toBlob(function(blob) {


        const url =
            URL.createObjectURL(blob);


        const a =
            document.createElement("a");


        a.href = url;


        a.download =
            type === "png"
            ? "image-result.png"
            : "image-result.jpeg";



        a.click();


        URL.revokeObjectURL(url);


    },

    type === "png"
    ? "image/png"
    : "image/jpeg"

    );


}

// =======================================
// 템플릿 저장
// =======================================

saveTemplateButton.addEventListener("click", saveTemplate);

function saveTemplate()
{

    const name =
        templateName.value.trim();

    if(name === "")
    {
        alert("템플릿 이름을 입력하세요.");
        return;
    }

    const template = {

        id: crypto.randomUUID(),

        name: name,

        text: editorState.text,

        textX: editorState.textX,

        textY: editorState.textY,

        fontSize: editorState.fontSize,

        fontColor: editorState.fontColor,

        ratio: editorState.ratio

    };

    templates.push(template);

    saveTemplates();

    renderTemplateList();

    templateName.value = "";

}

// =======================================
// localStorage 저장
// =======================================

function saveTemplates()
{

    localStorage.setItem(

        "templates",

        JSON.stringify(templates)

    );

}

// =======================================
// localStorage 불러오기
// =======================================

function loadTemplates()
{

    const saved =

        localStorage.getItem("templates");

    if(saved)
    {

        templates = JSON.parse(saved);

    }

}

// =======================================
// 템플릿 목록 출력
// =======================================

function renderTemplateList()
{

    templateList.innerHTML = "";

    templates.forEach(function(template)
    {

        const li =
            document.createElement("li");

        li.textContent =
            template.name;

        li.dataset.id =
            template.id;

        templateList.appendChild(li);

    });

}

loadTemplates();

renderTemplateList();