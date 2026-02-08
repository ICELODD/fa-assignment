using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using backend.Models;
using backend.Data;
using Microsoft.AspNetCore.Cors;

namespace backend.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [EnableCors("CorsPolicy")]
    public class CategoryController : ControllerBase
    {
        private readonly ApplicationDBContext _dbContext;

        public CategoryController(ApplicationDBContext dbContext)
        {
            _dbContext = dbContext;
        }

        [HttpGet("get-all-category")]
        public IActionResult GetAllCategory()
        {
            var result = _dbContext.Categories.ToList();

            return Ok(result);
        }

        [HttpPost("create-category")]
        public IActionResult CreateCategory([FromBody] Category category)
        {
            _dbContext.Categories.Add(category);
            _dbContext.SaveChanges();

            return Ok(category);
        }

        //[HttpPut("update-category")]
        //public IActionResult UpdateCategory([FromBody] Category category)
        //{
        //    var result = _dbContext.Categories.Find(category.Id);
        //    if (result == null)
        //    {
        //        return NotFound();
        //    }

        //    result.Name = category.Name;
        //    _dbContext.SaveChanges();

        //    return Ok(result);
        //}

        [HttpDelete("delete-category/{id}")]
        public IActionResult DeleteCategory(int id)
        {
            var result = _dbContext.Categories.Find(id);
            if (result == null)
            {
                return NotFound();
            }

            _dbContext.Categories.Remove(result);
            _dbContext.SaveChanges();

            return Ok(result);
        }
    }
}
