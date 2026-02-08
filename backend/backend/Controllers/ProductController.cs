using backend.Data;
using backend.Dto;
using backend.Models;
using Microsoft.AspNetCore.Cors;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace backend.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [EnableCors("CorsPolicy")]
    public class ProductController : ControllerBase
    {
        private readonly ApplicationDBContext _dbContext;

        public ProductController(ApplicationDBContext dbContext)
        {
            _dbContext = dbContext;
        }

        [HttpGet("get-all-product")]
        public IActionResult GetAllProduct(int? categoryId)
        {
            var query = _dbContext.Products
                .Join(
                    _dbContext.Categories,
                    p => p.CategoryId,
                    c => c.Id,
                    (p, c) => new
                    {
                        p.Id,
                        p.Sku,
                        p.Name,
                        p.Price,
                        p.Stock,
                        p.CategoryId,
                        CategoryName = c.Name
                    }
                );

            if (categoryId.HasValue)
            {
                query = query.Where(p => p.CategoryId == categoryId.Value);
            }

            var result = query.ToList();
            return Ok(result);
        }

        [HttpPost("create-product")]
        public IActionResult CreateProduct([FromBody] Product product)
        {
            if (string.IsNullOrWhiteSpace(product.Name))
                return BadRequest(new { message = "Name must be at least 3 characters" });

            if (product.Price <= 0)
                return BadRequest(new { message = "Price must be greater than 0" });

            if (product.Stock < 0)
                return BadRequest(new { message = "Stock cannot be negative" });

            if (_dbContext.Products.Any(p => p.Sku == product.Sku) || product.Sku.Length < 3 || string.IsNullOrWhiteSpace(product.Sku))
                return BadRequest(new { message = "SKU already exists / " });

            _dbContext.Products.Add(product);
            _dbContext.SaveChanges();

            return Ok(product);
        }

        [HttpPut("update-product")]
        public IActionResult UpdateProduct([FromBody] Product product)
        {
            var result = _dbContext.Products.Find(product.Id);
            if (result == null)
            {
                return NotFound();
            }

            result.Name = product.Name;
            result.Price = product.Price;
            result.CategoryId = product.CategoryId;

            _dbContext.SaveChanges();
            return Ok(result);
        }

        [HttpDelete("delete-product/{id}")]
        public IActionResult DeleteProduct(int id)
        {
            var result = _dbContext.Products.Find(id);
            if (result == null)
            {
                return NotFound();
            }

            _dbContext.Products.Remove(result);
            _dbContext.SaveChanges();

            return Ok(result);
        }

        [HttpGet("search")]
        public IActionResult SearchProduct(string? keyword)
        {
            if (string.IsNullOrWhiteSpace(keyword))
                return Ok(new List<object>());

            keyword = keyword.ToLower();

            var result = _dbContext.Products
                .Join(
                    _dbContext.Categories,
                    p => p.CategoryId,
                    c => c.Id,
                    (p, c) => new { p, c }
                )
                .Where(x =>
                    x.p.Name.ToLower().Contains(keyword) ||
                    x.p.Sku.ToLower().Contains(keyword)
                )
                .Select(x => new
                {
                    x.p.Id,
                    x.p.Sku,
                    x.p.Name,
                    x.p.Price,
                    x.p.Stock,
                    x.p.CategoryId,
                    CategoryName = x.c.Name
                })
                .ToList();

            return Ok(result);
        }

        [HttpPost("sell")]
        public IActionResult SellProduct([FromBody] SellProductRequest req)
        {
            if (req.Quantity <= 0)
            {
                return BadRequest("Quantity must be greater than 0");
            }

            var product = _dbContext.Products.Find(req.ProductId);
            if (product == null)
            {
                return NotFound("Product not found");
            }

            if (product.Stock < req.Quantity)
            {
                return BadRequest("Not enough stock");
            }

            product.Stock = product.Stock - req.Quantity;

            _dbContext.SaveChanges();

            return Ok(
                new {
                    message = "Product sold successfully",
                    productId = product.Id,
                    remainingStock = product.Stock
                });
        }

        [HttpPut("bulk-price-update")]
        public IActionResult BulkPriceUpdate([FromBody] List<BulkPriceUpdateRequest> req)
        {
            int successCount = 0;

            foreach (var item in req)
            {
                var product = _dbContext.Products.Find(item.ProductId);

                if (product != null)
                {
                    product.Price = item.NewPrice;
                    successCount++;
                }
            }

            _dbContext.SaveChanges();

            return Ok(
                new {
                    message = "Bulk price update completed",
                    totalRequested = req.Count,
                    updated = successCount
                });
        }
    }
}
