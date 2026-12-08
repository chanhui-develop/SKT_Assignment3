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
// 현재 작업 데이터
// 이후 텍스트, 템플릿 기능에서 확장 예정
// =======================================

const editorState = {

    image: null,

    fileName: ""

};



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



    ctx.drawImage(

        img,

        x,

        y,

        width,

        height

    );


}