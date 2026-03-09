using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SalesPulse.API.Data;
using SalesPulse.API.Models;
using Microsoft.AspNetCore.Authorization;

namespace SalesPulse.API.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/[controller]")]
    public class SurveysController : ControllerBase
    {
        private readonly SalesPulseDbContext _context;

        public SurveysController(SalesPulseDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<Survey>>> GetSurveys()
        {
            return await _context.Surveys.OrderByDescending(s => s.CreatedAt).ToListAsync();
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<Survey>> GetSurvey(Guid id)
        {
            var survey = await _context.Surveys.FindAsync(id);
            if (survey == null) return NotFound();
            return survey;
        }

        [HttpPost]
        public async Task<ActionResult<Survey>> CreateSurvey(Survey survey)
        {
            survey.Id = Guid.NewGuid();
            _context.Surveys.Add(survey);
            await _context.SaveChangesAsync();
            return CreatedAtAction(nameof(GetSurvey), new { id = survey.Id }, survey);
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateSurvey(Guid id, Survey survey)
        {
            if (id != survey.Id) return BadRequest();
            _context.Entry(survey).State = EntityState.Modified;
            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateConcurrencyException)
            {
                if (!_context.Surveys.Any(e => e.Id == id)) return NotFound();
                throw;
            }
            return NoContent();
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteSurvey(Guid id)
        {
            var survey = await _context.Surveys.FindAsync(id);
            if (survey == null) return NotFound();
            _context.Surveys.Remove(survey);
            await _context.SaveChangesAsync();
            return NoContent();
        }
    }
}
