// asyncHandler — wraps async controller functions
// Eliminates the need to write try/catch in every controller
// Any error thrown inside will be caught and passed to next()
// next() sends it to the global error middleware

const asyncHandler = (fn) => {
    return (req, res, next) => {
      Promise.resolve(fn(req, res, next)).catch(next);
    };
  };
  
  module.exports = asyncHandler;
  
  /*
    WITHOUT asyncHandler (bad):
    const getUser = async (req, res, next) => {
      try {
        const user = await UserService.getUser(req.params.id);
        res.json(user);
      } catch (err) {
        next(err); // must write this every time
      }
    };
  
    WITH asyncHandler (good):
    const getUser = asyncHandler(async (req, res) => {
      const user = await UserService.getUser(req.params.id);
      res.json(user);
      // errors auto caught and sent to error middleware ✅
    });
  */