const notFound = (req, res, next) => {
    const error = new Error(`Not Found - ${req.originalUrl}`);
    res.status(404);
    next(error);
};

const errorHandler = (err, req, res, next) => {
    const statusCode = res.statusCode === 200 ? 500 : res.statusCode;
    
    console.error(err.message, err.stack);

    res.status(statusCode);
    
    // Instead of rendering a separate error view immediately (unless one exists), 
    // we can return JSON or a generic error message, or render a 500 page.
    res.send(`<h1>Error</h1><p>${err.message}</p>`);
};

module.exports = { notFound, errorHandler };
