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
// 현재 작업 데이터
// 이후 텍스트, 템플릿 기능에서 확장 예정
// =======================================

const editorState = {

    image: null,

    fileName: "",

    // 표시할 문구
    text: "",

    // 글자 위치
    textX: 300,

    textY: 300,


    // 글자 크기
    fontSize: 40,


    // 글자 색상
    fontColor: "#ffffff"


};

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


    // Canvas 초기화

    ctx.clearRect(
        0,
        0,
        canvas.width,
        canvas.height
    );



    if (!editorState.image) {

        return;

    }



    const img = editorState.image;



    // 비율 유지하며 Canvas에 맞추기

    const scale = Math.min(

        canvas.width / img.width,

        canvas.height / img.height

    );



    const width = img.width * scale;

    const height = img.height * scale;



    const x =

        (canvas.width - width) / 2;



    const y =

        (canvas.height - height) / 2;

    drawBackgroundImage(
        img,
        x,
        y,
        width,
        height
    );
    
    drawText();
    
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

    ctx.fillText(

        editorState.text,

        editorState.textX,

        editorState.textY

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

// 마우스 드래그 구현 함수
// =======================================
// 마우스 누르기
// =======================================

canvas.addEventListener("mousedown", function (event) {

    const mouse = getCanvasMousePosition(event);

    if (isTextClicked(mouse.x, mouse.y)) {

        isDragging = true;

    }

});
// =======================================
// 마우스 이동
// =======================================

canvas.addEventListener("mousemove", function (event) {

    if (!isDragging) {

        return;

    }

    const mouse = getCanvasMousePosition(event);

    editorState.textX = mouse.x;

    editorState.textY = mouse.y;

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

    ctx.font =
        `${editorState.fontSize}px "Noto Sans KR", sans-serif`;

    const textWidth =
        ctx.measureText(editorState.text).width;

    const left =
        editorState.textX - textWidth / 2;

    const right =
        editorState.textX + textWidth / 2;

    const top =
        editorState.textY - editorState.fontSize / 2;

    const bottom =
        editorState.textY + editorState.fontSize / 2;

    return (

        mouseX >= left &&
        mouseX <= right &&
        mouseY >= top &&
        mouseY <= bottom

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