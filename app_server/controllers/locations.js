const { response } = require('express');
const request = require('request');

const apiOptions = {
    server: process.env.NODE_ENV === 'production'
        ? 'https://loc8r-qus3.onrender.com'
        : 'http://localhost:3000'
};
if (process.env.NODE_ENV === 'production') {
    apiOptions.server = 'https://loc8r-qus3.onrender.com';
}

// 장소 목록
const homelist = (req, res) => {
    const path = '/api/locations';

    const requestOptions = {
        url: `${apiOptions.server}${path}`,
        method: 'GET',
        json: {},
        qs: {
            lng: 126.964062,
            lat: 37.468769,
            maxDistance: 200
        }
    };

    request(requestOptions, (err, response, body) => {
        if (err || !response) {
            console.error('장소 목록 요청 오류:', err);
            return renderHomepage(req, res, null);
        }

        const statusCode = response.statusCode;
        let data = [];

        if (statusCode === 200 && Array.isArray(body) && body.length) {
            data = body.map((item) => {
                item.distance = formatDistance(item.distance);
                return item;
            });
        }

        renderHomepage(req, res, data);
    });
};

// 홈페이지 렌더링
const renderHomepage = (req, res, responseBody) => {
    let message = null;

    if (!(responseBody instanceof Array)) {
        message = 'API lookup error';
        responseBody = [];
    } else {
        if (!responseBody.length) {
            message = 'No places found nearby';
        }
    }

    res.render('locations-list', {
        title: 'Loc8r - find a place to work with wifi',
        pageHeader: {
            title: 'Loc8r',
            strapLine: 'Find places to work with wifi near you!'
        },
        sidebar: "Looking for wifi and a seat? Loc8r helps you find places to work when out and about. Perhaps with coffee, cake or a pint? Let Loc8r help you find the place you're looking for.",
        locations: responseBody,
        message
    });
};

// 거리 표시
const formatDistance = (distance) => {
    let thisDistance = 0;
    let unit = 'm';

    if (distance > 1000) {
        thisDistance = parseFloat(distance / 1000).toFixed(1);
        unit = 'km';
    } else {
        thisDistance = Math.floor(distance);
    }

    return thisDistance + unit;
};

// 장소 상세 페이지
const renderDetailPage = (req, res, location) => {
    res.render('location-info', {
        title: location.name,
        pageHeader: {
            title: location.name
        },
        sidebar: {
            context: 'is on Loc8r because it has accessible wifi and space to sit down with your laptop and get some work done.',
            callToAction: "If you've been and you like it - or if you don't - please leave a review to help other people just like you"
        },
        location
    });
};

// 오류 페이지
const showError = (req, res, status) => {
    let title = '';
    let content = '';

    if (status === 404) {
        title = '404, page not found';
        content = "Oh dear. Looks like you can't find this page. Sorry.";
    } else {
        title = `${status}, something's gone wrong`;
        content = 'Something, somewhere, has gone just a little bit wrong.';
    }

    res.status(status);
    res.render('generic-text', {
        title,
        content
    });
};

// 리뷰 작성 폼
const renderReviewForm = (req, res, { name }) => {
    res.render('location-review-form', {
        title: `Review ${name} on Loc8r`,
        pageHeader: {
            title: `Review ${name}`
        },
        error: req.query.err
    });
};

// 장소 정보 조회
const getLocationInfo = (req, res, callback) => {
    const path = `/api/locations/${req.params.locationid}`;

    const requestOptions = {
        url: `${apiOptions.server}${path}`,
        method: 'GET',
        json: {}
    };

    request(requestOptions, (err, response, body) => {
        if (err || !response) {
            console.error('장소 상세 요청 오류:', err);
            return showError(req, res, 500);
        }

        const statusCode = response.statusCode;

        if (statusCode === 200 && body && body.coords) {
            const data = body;

            data.coords = {
                lng: body.coords[0],
                lat: body.coords[1]
            };

            callback(req, res, data);
        } else {
            showError(req, res, statusCode || 500);
        }
    });
};

// 장소 상세 페이지 표시
const locationInfo = (req, res) => {
    getLocationInfo(req, res,
        (req, res, responseData) => renderDetailPage(req, res, responseData)
    );
};

// 리뷰 작성 페이지 표시
const addReview = (req, res) => {
    getLocationInfo(req, res,
        (req, res, responseData) => renderReviewForm(req, res, responseData)
    );
};

// 리뷰 등록
const doAddReview = (req, res) => {
    const locationid = req.params.locationid;
    const path = `/api/locations/${locationid}/reviews`;

    const postdata = {
        author: req.body.name,
        rating: parseInt(req.body.rating, 10),
        reviewText: req.body.review
    };

    const requestOptions = {
        url: `${apiOptions.server}${path}`,
        method: 'POST',
        json: postdata
    };

    if (!postdata.author || !postdata.rating || !postdata.reviewText) {
        return res.redirect(`/location/${locationid}/review/new?err=val`);
    }

    request(requestOptions, (err, response, body) => {
        if (err || !response) {
            console.error('리뷰 등록 요청 오류:', err);
            return showError(req, res, 500);
        }

        const statusCode = response.statusCode;

        if (statusCode === 201) {
            res.redirect(`/location/${locationid}`);
        } else if (statusCode === 400 && body && body.name === 'ValidationError') {
            res.redirect(`/location/${locationid}/review/new?err=val`);
        } else {
            showError(req, res, statusCode || 500);
        }
    });
};

module.exports = {
    homelist,
    locationInfo,
    addReview,
    doAddReview
};
