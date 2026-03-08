// Standard API Response class
// Every response from the API follows this structure
// This ensures consistency across all endpoints

class ApiResponse {
    constructor(statusCode, data, message = 'Success') {
      this.statusCode = statusCode;
      this.success = statusCode < 400;
      this.message = message;
      this.data = data;
    }
  }
  
  module.exports = ApiResponse;
  
  /*
    Usage in controller:
    res.status(200).json(new ApiResponse(200, user, 'User fetched successfully'));
  
    Output:
    {
      "statusCode": 200,
      "success": true,
      "message": "User fetched successfully",
      "data": { "id": 1, "name": "Raj" }
    }
  */