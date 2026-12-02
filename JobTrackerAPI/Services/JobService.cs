using JobTrackerAPI.Data;
using JobTrackerAPI.DTOs;
using JobTrackerAPI.Models;
using JobTrackerAPI.Services.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace JobTrackerAPI.Services
{
    public class JobService : IJobService
    {
        private readonly AppDbContext _context;

        public JobService(AppDbContext context)
        {
            _context = context;
        }

        public async Task<Job> CreateJob(Job job)
        {
            _context.Jobs.Add(job);
            await _context.SaveChangesAsync();
            return job;
        }

        public async Task<Job> DeleteJob(int id, int userId)
        {
            var deleteJob = await _context.Jobs.FirstOrDefaultAsync(j => j.Id == id && j.UserId == userId);

            if (deleteJob == null)
                return null;

            _context.Jobs.Remove(deleteJob);
            await _context.SaveChangesAsync();
            return deleteJob;
        }


        public async Task<List<JobDto>> GetAllJobs(
    int userId,
    string? search,
    string? status,
      int page,
      int pageSize)
        {
            Console.WriteLine("SEARCH = " + search);
            Console.WriteLine("STATUS = " + status);

            var query = _context.Jobs
     .Where(j => j.UserId == userId)
     .AsQueryable();

            if (!string.IsNullOrEmpty(search))
            {
                query = query.Where(j =>
            j.Company.ToLower().Contains(search.ToLower()) ||
            j.Position.ToLower().Contains(search.ToLower()));
            }

            if (!string.IsNullOrEmpty(status))
            {
                query = query.Where(j =>
             j.Status.ToLower() == status.ToLower());
            }

            query = query
    .Skip((page - 1) * pageSize)
    .Take(pageSize);
            var jobs = await query.ToListAsync();
            return jobs.Select(j => new JobDto
            {
                Id = j.Id,
                Company = j.Company,
                Position = j.Position,
                Status = j.Status
            }).ToList();
        }

        public async Task<Job> UpdateJob(int id,int userId,Job job)
        {
            var existingJob = await _context.Jobs.FirstOrDefaultAsync(j => j.Id == id && j.UserId == userId);

            if (existingJob == null)
                return null;

            existingJob.Company = job.Company;
            existingJob.Position = job.Position;
            existingJob.Status = job.Status;

            await _context.SaveChangesAsync();
            return existingJob;
        }

        public async Task<List<JobDto>> GetJobsByUser(int userId)
        {
            var jobs = await _context.Jobs
                .Where(j => j.UserId == userId)
                .ToListAsync();

            return jobs.Select(j => new JobDto
            {
                Id = j.Id,
                Company = j.Company,
                Position = j.Position,
                Status = j.Status
            }).ToList();
        }

    }
}
