require('dotenv').config();

var createError = require('http-errors');
var express = require('express');
var path = require('path');
var cookieParser = require('cookie-parser');
var logger = require('morgan');

// CORS 모듈 추가
const cors = require('cors');

// Passport 불러오기
const passport = require('passport');

// MongoDB 모델 연결
require('./app_api/models/db');

// Passport 로컬 인증 설정
require('./app_api/config/passport');

// 라우터
//var indexRouter = require('./app_server/routes/index');
var usersRouter = require('./app_server/routes/users');
var apiRouter = require('./app_api/routes/index');

var app = express();

// CORS 설정 (24-4)
const corsOptions = {
  origin: '*',
  optionsSuccessStatus: 200
};

app.use(cors(corsOptions));

app.use('/api', (req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');

  res.header(
    'Access-Control-Allow-Headers',
    'Origin, X-Requested-With, Content-Type, Accept, Authorization'
  );

  next();
});

// view engine setup
app.set('views', path.join(__dirname, 'app_server', 'views'));
app.set('view engine', 'pug');

// 미들웨어
app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());

// 정적 파일 제공
app.use(express.static(path.join(__dirname, 'public')));

// Angular 빌드 파일 제공
app.use(express.static(
  path.join(__dirname, 'app_public', 'build', 'browser')
));

// Passport 초기화
app.use(passport.initialize());

// routes
//app.use('/', indexRouter);
app.use('/users', usersRouter);
app.use('/api', apiRouter);

// Angular 페이지 라우팅
app.get(
  /^\/(?:about|login|register|location\/[a-fA-F0-9]{24})?\/?$/,
  function(req, res) {
    res.sendFile(
      path.join(
        __dirname,
        'app_public',
        'build',
        'browser',
        'index.html'
      )
    );
  }
);

// JWT 인증 오류 처리
app.use((err, req, res, next) => {
  if (err.name === 'UnauthorizedError') {
    return res
      .status(401)
      .json({
        message: err.name + ': ' + err.message
      });
  }

  next(err);
});

// catch 404 and forward to error handler
app.use(function(req, res, next) {
  next(createError(404));
});

// error handler
app.use(function(err, req, res, next) {
  res.locals.message = err.message;
  res.locals.error =
    req.app.get('env') === 'development' ? err : {};

  res.status(err.status || 500);
  res.render('error');
});

module.exports = app;