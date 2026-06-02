let stars = [];
let bullets = [];
let hearts = [];
let lastHeartSpawn = 0;
let score = 0;
let gameState = "start"; // "start", "playing", "win", 或 "lose"
let startTime = 0;
const GAME_LIMIT = 30000; // 30 秒 (30000 毫秒)

let lastSuperEndTime = -10000; // 初始設為負值讓一開始就能充能
let superStartTime = 0;
let isSuperActive = false;

let decorStars = []; // 首頁裝飾用的星星

function setup() {
  // 建立全螢幕畫布
  let cvs = createCanvas(windowWidth, windowHeight);
  cvs.elt.oncontextmenu = () => false; // 攔截右鍵選單
  noStroke();

  // 固定三顆首頁裝飾星星的位置與顏色
  decorStars = [
    { x: width * 0.15, y: height * 0.2, size: 45, col: color(255, 215, 0) },   // 左上黃色星星
    { x: width * 0.85, y: height * 0.25, size: 50, col: color(255, 105, 180) }, // 右上粉色星星
    { x: width * 0.2,  y: height * 0.8, size: 40, col: color(0, 255, 255) }    // 左下藍色星星
  ];
}

function initGame() {
  // 初始化固定數量的星星（例如 15 顆）
  stars = [];
  bullets = [];
  hearts = [];
  score = 0;
  startTime = millis();
  lastHeartSpawn = millis();
  lastSuperEndTime = millis(); // 修正：一開始必須重新充能
  isSuperActive = false;
  gameState = "playing";
  for (let i = 0; i < 15; i++) {
    let s = { active: true };
    resetStar(s);
    // 初始時稍微打散位置，不要讓所有星星都在邊界外
    s.x = random(width);
    s.y = random(height);
    stars.push(s);
  }
}

function draw() {
  background(0); // 背景改為黑色

  if (gameState === "start") {
    showStartScreen();
  } else if (gameState === "playing") {
    runGame();
    if (score >= 200) {
      gameState = "win";
    } else if (millis() - startTime >= GAME_LIMIT) {
      gameState = "lose";
    }
  } else if (gameState === "win") {
    showWinScreen();
  } else if (gameState === "lose") {
    showLoseScreen();
  }
}

function runGame() {
  // 0. 顯示左上角得分 UI
  fill(255);
  textSize(24);
  textAlign(LEFT, TOP);
  text(`Score: ${score} / 200`, 20, 20);

  // 0.5 顯示正上方倒數計時
  let elapsed = millis() - startTime;
  let remaining = ceil((GAME_LIMIT - elapsed) / 1000);
  fill(255); // 改成白色
  textSize(32);
  textAlign(CENTER, TOP);
  text(`剩餘時間: ${max(0, remaining)}s`, width / 2, 20);
  textAlign(LEFT, TOP); // 重設對齊基準點

  // 0.6 顯示右上角充能 UI
  let now = millis();
  let chargeRatio = 0;
  let barColor = color(100, 100, 255);

  if (isSuperActive) {
    chargeRatio = 1 - (now - superStartTime) / 5000;
    barColor = color(255, 50, 50); // 使用中顯示紅色
    if (now - superStartTime > 5000) {
      isSuperActive = false;
      lastSuperEndTime = now;
    }
  } else {
    chargeRatio = min(1, (now - lastSuperEndTime) / 10000);
    if (chargeRatio >= 1) barColor = color(50, 255, 50); // 充能完畢顯示綠色
  }

  fill(50);
  rect(width - 220, 20, 200, 20, 5);
  fill(barColor);
  rect(width - 220, 20, 200 * chargeRatio, 20, 5);
  fill(255);
  textSize(14);
  textAlign(RIGHT, TOP);
  text(isSuperActive ? "超強模式中！" : "超強力充能", width - 20, 45);
  textAlign(LEFT, TOP);

  // 1. 繪製星星
  for (let s of stars) {
    if (s.active) {
      if (s.dying) {
        s.y += 12; // 垂直掉落速度
        if (s.y > height + 100) resetStar(s); // 掉出畫面後重置
      } else {
        s.x += s.vx;
        s.y += s.vy;
        if (s.x < -100 || s.x > width + 100) s.vx *= -1;
        if (s.y < -100 || s.y > height + 100) s.vy *= -1;
      }

      fill(s.dying ? 255 : s.col); // 死亡時變白色
      drawStar(s.x, s.y, s.size / 2.5, s.size, 5);
      
      if (s.dying) {
        // 繪製驚恐叉叉眼
        stroke(0); strokeWeight(2);
        let xl = s.size * 0.1;
        line(s.x - s.size*0.2 - xl, s.y - s.size*0.1 - xl, s.x - s.size*0.2 + xl, s.y - s.size*0.1 + xl);
        line(s.x - s.size*0.2 + xl, s.y - s.size*0.1 - xl, s.x - s.size*0.2 - xl, s.y - s.size*0.1 + xl);
        line(s.x + s.size*0.2 - xl, s.y - s.size*0.1 - xl, s.x + s.size*0.2 + xl, s.y - s.size*0.1 + xl);
        line(s.x + s.size*0.2 + xl, s.y - s.size*0.1 - xl, s.x + s.size*0.2 - xl, s.y - s.size*0.1 + xl);
        noStroke();
        // 驚恐的小圓嘴
        fill(0);
        circle(s.x, s.y + s.size * 0.15, s.size * 0.15);
      } else {
      // 繪製眼睛
      fill(0);
      circle(s.x - s.size * 0.2, s.y - s.size * 0.1, s.size * 0.15);
      circle(s.x + s.size * 0.2, s.y - s.size * 0.1, s.size * 0.15);
      
      // 繪製腮紅 (星星)
      fill(255, 150, 150, 150); // 帶透明度的粉紅色
      ellipse(s.x - s.size * 0.25, s.y + s.size * 0.05, s.size * 0.2, s.size * 0.1);
      ellipse(s.x + s.size * 0.25, s.y + s.size * 0.05, s.size * 0.2, s.size * 0.1);
      
      // 繪製嘴巴
      noFill();
      stroke(0);
      strokeWeight(1.5);
      arc(s.x, s.y + s.size * 0.1, s.size * 0.3, s.size * 0.2, 0, PI);
      noStroke();
      }
    }
  }

  // 1.5 處理愛心 (每 15 秒出現一個)
  if (millis() - lastHeartSpawn > 15000) {
    spawnHeart();
    lastHeartSpawn = millis();
  }

  for (let i = hearts.length - 1; i >= 0; i--) {
    let h = hearts[i];
    if (h.dying) {
      h.y += 12;
      if (h.y > height + 100) hearts.splice(i, 1);
    } else {
      h.x += h.vx;
      h.y += h.vy;
      if (h.x < -200 || h.x > width + 200 || h.y < -200 || h.y > height + 200) hearts.splice(i, 1);
    }

    drawHeart(h.x, h.y, h.size, h.dying ? 255 : color(255, 100, 100));
    
    if (h.dying) {
      stroke(0); strokeWeight(2);
      let xl = h.size * 0.15;
      line(h.x - h.size*0.3 - xl, h.y + h.size*0.2 - xl, h.x - h.size*0.3 + xl, h.y + h.size*0.2 + xl);
      line(h.x - h.size*0.3 + xl, h.y + h.size*0.2 - xl, h.x - h.size*0.3 - xl, h.y + h.size*0.2 + xl);
      line(h.x + h.size*0.3 - xl, h.y + h.size*0.2 - xl, h.x + h.size*0.3 + xl, h.y + h.size*0.2 + xl);
      line(h.x + h.size*0.3 + xl, h.y + h.size*0.2 - xl, h.x + h.size*0.3 - xl, h.y + h.size*0.2 + xl);
      noStroke();
      fill(0);
      circle(h.x, h.y + h.size * 0.4, h.size * 0.2);
    } else {
    // 繪製愛心的臉部表情
    fill(0);
    circle(h.x - h.size * 0.3, h.y + h.size * 0.2, h.size * 0.2);
    circle(h.x + h.size * 0.3, h.y + h.size * 0.2, h.size * 0.2);

    // 繪製腮紅 (愛心)
    fill(255, 180, 180, 180);
    ellipse(h.x - h.size * 0.45, h.y + h.size * 0.35, h.size * 0.25, h.size * 0.12);
    ellipse(h.x + h.size * 0.45, h.y + h.size * 0.35, h.size * 0.25, h.size * 0.12);

    noFill();
    stroke(0);
    strokeWeight(2);
    arc(h.x, h.y + h.size * 0.4, h.size * 0.5, h.size * 0.3, 0, PI);
    noStroke();
    }
  }

  // 2. 處理子彈運動與碰撞
  for (let i = bullets.length - 1; i >= 0; i--) {
    let b = bullets[i];
    b.x += b.vx;
    b.y += b.vy;
    fill(255, 255, 0);
    circle(b.x, b.y, b.size || 6);

    // 檢查是否擊中星星
    for (let s of stars) {
      let hitDist = (b.size || 6) / 2 + s.size;
      if (s.active && !s.dying && dist(b.x, b.y, s.x, s.y) < hitDist) {
        score += s.points; // 增加星星對應的分數
        s.dying = true; // 進入死亡掉落狀態
        s.vx = 0; // 停止水平移動
        bullets.splice(i, 1);
        break;
      }
    }
    // 檢查是否擊中愛心
    for (let j = hearts.length - 1; j >= 0; j--) {
      let h = hearts[j];
      let hitDist = (b.size || 6) / 2 + h.size;
      if (!h.dying && dist(b.x, b.y, h.x, h.y + h.size * 0.5) < hitDist) {
        score += 20; // 愛心固定 20 分
        h.dying = true;
        h.vx = 0;
        bullets.splice(i, 1);
        break;
      }
    }
    // 移除螢幕外子彈
    if (b && (b.x < 0 || b.x > width || b.y < 0 || b.y > height)) bullets.splice(i, 1);
  }

  // 3. 中心機關槍
  push();
  translate(width / 2, height / 2);
  let angle = atan2(mouseY - height / 2, mouseX - width / 2);
  rotate(angle);
  fill(100);
  rect(0, -10, 60, 20); // 槍管
  fill(150);
  circle(0, 0, 40); // 機身
  pop();
}

function showStartScreen() {
  // 背景裝飾 (微小點點)
  fill(255, 255, 255, 100);
  for(let i=0; i<20; i++) circle(noise(i)*width, noise(i+10)*height, 2);

  // 繪製首頁裝飾星星
  for (let s of decorStars) {

    push();
    fill(s.col);
    drawStar(s.x, s.y, s.size / 2.5, s.size, 5);
    // 裝飾臉部
    fill(0);
    circle(s.x - s.size * 0.2, s.y - s.size * 0.1, s.size * 0.15);
    circle(s.x + s.size * 0.2, s.y - s.size * 0.1, s.size * 0.15);
    fill(255, 150, 150, 150);
    ellipse(s.x - s.size * 0.25, s.y + s.size * 0.05, s.size * 0.2, s.size * 0.1);
    ellipse(s.x + s.size * 0.25, s.y + s.size * 0.05, s.size * 0.2, s.size * 0.1);
    noFill(); stroke(0); strokeWeight(1);
    arc(s.x, s.y + s.size * 0.1, s.size * 0.3, s.size * 0.2, 0, PI);
    pop();
  }

  // 標題
  fill(255);
  textSize(64);
  textAlign(CENTER, CENTER);
  text("星星射擊大戰", width / 2, height / 2 - 150);
  
  textSize(24);
  text("左鍵：普通射擊 | 右鍵：強力充能砲", width / 2, height / 2 - 80);

  fill(200, 200, 255);
  text("黃色星星: 15分 | 粉色星星: 10分 | 藍色星星: 5分", width / 2, height / 2 - 30);
  fill(255, 150, 150);
  text("每 15 秒會出現神祕愛心：20分", width / 2, height / 2 + 20);

  // 開始按鈕
  let btnW = 200, btnH = 60;
  let btnX = width / 2 - btnW / 2;
  let btnY = height / 2 + 100;
  fill(255);
  rect(btnX, btnY, btnW, btnH, 10);
  fill(0);
  text("開始遊戲", width / 2, btnY + btnH / 2);

  // 右下角學號姓名
  fill(255);
  textSize(16);
  textAlign(RIGHT, BOTTOM);
  text("411136541江奕葳", width - 20, height - 20);
}

function showWinScreen() {
  // 半透明遮罩
  fill(0, 0, 0, 200);
  rect(0, 0, width, height);

  // 過關文字
  fill(0, 255, 0);
  textSize(64);
  textAlign(CENTER, CENTER);
  text("過關成功！", width / 2, height / 2 - 50);

  // 繪製「再玩一次」按鈕
  let btnW = 200, btnH = 60;
  let btnX = width / 2 - btnW / 2;
  let btnY = height / 2 + 50;
  
  fill(255);
  rect(btnX, btnY, btnW, btnH, 10);
  fill(0);
  textSize(24);
  text("再玩一次", width / 2, btnY + btnH / 2);
}

function showLoseScreen() {
  // 半透明遮罩
  fill(0, 0, 0, 200);
  rect(0, 0, width, height);

  // 失敗文字
  fill(255, 0, 0);
  textSize(64);
  textAlign(CENTER, CENTER);
  text("過關失敗！", width / 2, height / 2 - 50);

  // 繪製「再試一次」按鈕
  let btnW = 200, btnH = 60;
  let btnX = width / 2 - btnW / 2;
  let btnY = height / 2 + 50;
  
  fill(255);
  rect(btnX, btnY, btnW, btnH, 10);
  fill(0);
  textSize(24);
  text("再試一次", width / 2, btnY + btnH / 2);
}

// 新增：重置星星到畫面邊界外的邏輯
function resetStar(s) {
  let type = floor(random(3));
  let starData = [
    { c: color(255, 215, 0), s: 40, p: 15 }, // 黃色 15 分
    { c: color(255, 105, 180), s: 65, p: 10 }, // 粉色 10 分
    { c: color(0, 255, 255), s: 90, p: 5 }   // 藍色 5 分
  ];
  
  s.col = starData[type].c;
  s.size = starData[type].s;
  s.points = starData[type].p;
  
  s.dying = false; // 重置狀態
  // 隨機選擇從哪一個邊界出現 (0:左, 1:右, 2:上, 3:下)
  let side = floor(random(4));
  let margin = 100;
  
  if (side === 0) { // 左邊
    s.x = -margin; s.y = random(height);
    s.vx = random(1, 3); s.vy = random(-1, 1);
  } else if (side === 1) { // 右邊
    s.x = width + margin; s.y = random(height);
    s.vx = random(-3, -1); s.vy = random(-1, 1);
  } else if (side === 2) { // 上邊
    s.x = random(width); s.y = -margin;
    s.vx = random(-1, 1); s.vy = random(1, 3);
  } else { // 下邊
    s.x = random(width); s.y = height + margin;
    s.vx = random(-1, 1); s.vy = random(-3, -1);
  }
  
  s.active = true;
}

function spawnHeart() {
  let h = {
    size: 40,
    vx: 0, vy: 0,
    x: 0, y: 0,
    dying: false
  };
  let side = floor(random(4));
  let margin = 100;
  if (side === 0) { h.x = -margin; h.y = random(height); h.vx = random(1, 2.5); h.vy = random(-1, 1); }
  else if (side === 1) { h.x = width + margin; h.y = random(height); h.vx = random(-2.5, -1); h.vy = random(-1, 1); }
  else if (side === 2) { h.x = random(width); h.y = -margin; h.vx = random(-1, 1); h.vy = random(1, 2.5); }
  else { h.x = random(width); h.y = height + margin; h.vx = random(-1, 1); h.vy = random(-2.5, -1); }
  hearts.push(h);
}

function drawHeart(x, y, size, col) {
  fill(col || color(255, 100, 100)); 
  push();
  translate(x, y);
  beginShape();
  // 使用貝茲曲線繪製愛心
  vertex(0, 0);
  bezierVertex(-size, -size, -size * 1.5, size, 0, size * 1.5);
  bezierVertex(size * 1.5, size, size, -size, 0, 0);
  endShape(CLOSE);
  pop();
}

function mousePressed() {
  if (gameState === "playing") {
    if (mouseButton === RIGHT) {
      if (!isSuperActive) {
        // 如果充能滿了，點擊右鍵啟動超強模式並射出第一發大子彈
        if (millis() - lastSuperEndTime >= 10000) {
          isSuperActive = true;
          superStartTime = millis();
          fireBullet(60); // 充能大子彈
        }
      } else {
        // 模式啟動中，直接用右鍵發射大子彈
        fireBullet(60);
      }
    } else {
      // 按下左鍵：發射普通子彈
      fireBullet(6);
    }
  } else if (gameState === "start") {
    // 檢查點擊「開始遊戲」
    let btnW = 200, btnH = 60;
    let btnX = width / 2 - btnW / 2;
    let btnY = height / 2 + 100;
    if (mouseX > btnX && mouseX < btnX + btnW && mouseY > btnY && mouseY < btnY + btnH) {
      initGame();
    }
  } else if (gameState === "win" || gameState === "lose") {
    // 檢查是否點擊在「再玩一次」按鈕範圍內
    let btnW = 200, btnH = 60;
    let btnX = width / 2 - btnW / 2;
    let btnY = height / 2 + 50;
    if (mouseX > btnX && mouseX < btnX + btnW && mouseY > btnY && mouseY < btnY + btnH) {
      initGame();
    }
  }
}

// 輔助函式：發射子彈
function fireBullet(bulletSize) {
  let angle = atan2(mouseY - height / 2, mouseX - width / 2);
  bullets.push({
    x: width / 2, y: height / 2,
    vx: cos(angle) * 15, vy: sin(angle) * 15,
    size: bulletSize
  });
}

function drawStar(x, y, radius1, radius2, npoints) {
  let angle = TWO_PI / npoints;
  let halfAngle = angle / 2.0;
  beginShape();
  for (let a = 0; a < TWO_PI; a += angle) {
    let sx = x + cos(a) * radius2;
    let sy = y + sin(a) * radius2;
    vertex(sx, sy);
    sx = x + cos(a + halfAngle) * radius1;
    sy = y + sin(a + halfAngle) * radius1;
    vertex(sx, sy);
  }
  endShape(CLOSE);
}

// 確保視窗大小改變時，畫布也會跟著縮放
function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}
