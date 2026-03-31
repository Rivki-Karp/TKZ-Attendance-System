using Microsoft.EntityFrameworkCore;
using TKZ.Core.Entities;
using TKZ.Core.Interfaces;
using TKZ.Data.Context;

namespace TKZ.Data.Repositories;

public sealed class UserRepository(TkzDbContext context) : IUserRepository
{
    public async Task<User?> GetByUsernameAsync(string username) =>
        await context.Users.FirstOrDefaultAsync(u => u.Username == username);

    public async Task<User?> GetByEmailAsync(string email) =>
        await context.Users.FirstOrDefaultAsync(u => u.Email == email);

    public async Task<User?> GetByIdAsync(int id) =>
        await context.Users.FindAsync(id);

    public async Task<bool> ExistsByUsernameAsync(string username) =>
        await context.Users.AnyAsync(u => u.Username == username);

    public async Task<bool> ExistsByEmailAsync(string email) =>
        await context.Users.AnyAsync(u => u.Email == email);

    public async Task<IEnumerable<User>> GetAllAsync() =>
        await context.Users.OrderBy(u => u.FullName).ToListAsync();

    public async Task AddAsync(User user) =>
        await context.Users.AddAsync(user);

    public async Task SaveChangesAsync() =>
        await context.SaveChangesAsync();
}
