namespace backend.Dto
{
    public class SellProductRequest
    {
        public int ProductId { get; set; }
        public int Quantity { get; set; }
    }

    public class BulkPriceUpdateRequest
    {
        public int ProductId { get; set; }
        public double NewPrice { get; set; }
    }
}
